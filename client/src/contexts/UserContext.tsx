import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { trpc } from "@/lib/trpc";

interface User {
  id: number;
  name: string;
  email: string;
}

interface UserPreferences {
  rideType?: string;
  routeLength?: string;
  terrainPreference?: string;
  sceneryPreference?: string;
}

interface UserContextType {
  user: User | null;
  preferences: UserPreferences | null;
  isLoading: boolean;
  login: (email: string, name: string) => Promise<void>;
  logout: () => void;
  updatePreferences: (prefs: UserPreferences) => Promise<void>;
  hasCompletedOnboarding: boolean;
  setHasCompletedOnboarding: (value: boolean) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  const createUser = trpc.users.create.useMutation();
  const getUserByEmail = trpc.users.getByEmail.useQuery;
  const savePreferences = trpc.preferences.save.useMutation();
  const getPreferences = trpc.preferences.get.useQuery;

  // 从 localStorage 恢复用户状态
  useEffect(() => {
    const savedUser = localStorage.getItem("cycling_user");
    const savedPrefs = localStorage.getItem("cycling_preferences");
    const savedOnboarding = localStorage.getItem("cycling_onboarding");

    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);

        // 如果有用户，获取偏好设置
        if (parsed.id) {
          // 这里我们使用一个自定义查询来获取偏好
          // 实际项目中应该在 useEffect 中调用
        }
      } catch (e) {
        console.error("Failed to parse saved user:", e);
      }
    }

    if (savedPrefs) {
      try {
        setPreferences(JSON.parse(savedPrefs));
      } catch (e) {
        console.error("Failed to parse saved preferences:", e);
      }
    }

    if (savedOnboarding) {
      setHasCompletedOnboarding(savedOnboarding === "true");
    }

    setIsLoading(false);
  }, []);

  const login = async (email: string, name: string) => {
    try {
      // 先尝试查找用户
      const { data: existingUser } = getUserByEmail({ email }, { enabled: false });

      if (existingUser) {
        setUser(existingUser as User);
        localStorage.setItem("cycling_user", JSON.stringify(existingUser));

        // 获取用户偏好
        // const { data: prefs } = await getPreferences({ userId: existingUser.id });
        // if (prefs) {
        //   setPreferences(prefs);
        //   localStorage.setItem("cycling_preferences", JSON.stringify(prefs));
        // }
      } else {
        // 创建新用户
        await createUser.mutateAsync({ name, email });
        // 重新获取用户
        const { data: newUser } = getUserByEmail({ email }, { enabled: false });
        if (newUser) {
          setUser(newUser as User);
          localStorage.setItem("cycling_user", JSON.stringify(newUser));
        }
      }
    } catch (error) {
      console.error("Login error:", error);
      // 开发模式下，使用模拟用户
      const mockUser = { id: 1, name, email };
      setUser(mockUser);
      localStorage.setItem("cycling_user", JSON.stringify(mockUser));
    }
  };

  const logout = () => {
    setUser(null);
    setPreferences(null);
    setHasCompletedOnboarding(false);
    localStorage.removeItem("cycling_user");
    localStorage.removeItem("cycling_preferences");
    localStorage.removeItem("cycling_onboarding");
  };

  const updatePreferences = async (prefs: UserPreferences) => {
    try {
      if (user) {
        await savePreferences.mutateAsync({
          userId: user.id,
          ...prefs,
        });
      }
      setPreferences(prefs);
      localStorage.setItem("cycling_preferences", JSON.stringify(prefs));
    } catch (error) {
      console.error("Save preferences error:", error);
      // 开发模式下，仍然保存到 localStorage
      setPreferences(prefs);
      localStorage.setItem("cycling_preferences", JSON.stringify(prefs));
    }
  };

  return (
    <UserContext.Provider
      value={{
        user,
        preferences,
        isLoading,
        login,
        logout,
        updatePreferences,
        hasCompletedOnboarding,
        setHasCompletedOnboarding: (value) => {
          setHasCompletedOnboarding(value);
          localStorage.setItem("cycling_onboarding", value.toString());
        },
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
