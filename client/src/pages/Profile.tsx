import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useUser } from "@/contexts/UserContext";
import { ChevronLeft, User, Settings, Heart, MapPin, Trophy, LogOut, Bike } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function Profile() {
  const { user, preferences, logout } = useUser();
  const [, setLocation] = useLocation();

  const handleLogout = () => {
    logout();
    toast.success("已退出登录");
    setLocation("/");
  };

  const menuItems = [
    { icon: Heart, label: "我的偏好", href: "/preferences", value: getPreferenceText() },
    { icon: MapPin, label: "收藏路线", href: "/favorites" },
    { icon: Trophy, label: "我的成就", href: "/achievements" },
    { icon: Settings, label: "设置", href: "/settings" },
  ];

  function getPreferenceText() {
    if (!preferences) return "未设置";
    const parts = [];
    if (preferences.rideType) {
      const typeMap: Record<string, string> = {
        leisure: "休闲骑",
        training: "训练骑",
        scenic: "风景骑",
        urban: "城市探索",
      };
      parts.push(typeMap[preferences.rideType]);
    }
    if (preferences.routeLength) {
      const lengthMap: Record<string, string> = {
        short: "短距离",
        medium: "中距离",
        long: "长距离",
      };
      parts.push(lengthMap[preferences.routeLength]);
    }
    return parts.join(" · ") || "已设置";
  }

  return (
    <div className="min-h-screen bg-background pb-6">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="flex items-center gap-3 px-4 py-3">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-lg font-semibold">个人中心</h1>
        </div>
      </header>

      {/* 用户信息 */}
      <div className="px-4 py-6">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
            <User className="w-10 h-10 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold">{user?.name || "骑行者"}</h2>
            <p className="text-muted-foreground">{user?.email || "未登录"}</p>
            <div className="flex items-center gap-1 mt-1 text-sm text-primary">
              <Bike className="w-4 h-4" />
              <span>累计骑行 86.4 公里</span>
            </div>
          </div>
        </div>
      </div>

      {/* 菜单列表 */}
      <main className="px-4 space-y-3">
        {menuItems.map((item) => (
          <Link key={item.label} href={item.href}>
            <Card className="bg-card hover:bg-secondary/50 transition-colors cursor-pointer">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                  <item.icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">{item.label}</div>
                  {item.value && (
                    <div className="text-sm text-muted-foreground">{item.value}</div>
                  )}
                </div>
                <ChevronLeft className="w-5 h-5 text-muted-foreground rotate-180" />
              </CardContent>
            </Card>
          </Link>
        ))}

        {/* 退出登录 */}
        <Button
          variant="outline"
          className="w-full mt-6"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4 mr-2" />
          退出登录
        </Button>
      </main>
    </div>
  );
}
