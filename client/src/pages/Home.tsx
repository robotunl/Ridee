import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { APP_NAME, BEIJING_ROUTES, DIFFICULTY_LEVELS } from "@/const";
import { useUser } from "@/contexts/UserContext";
import { MapPin, Navigation, Clock, TrendingUp, Flame, Users, Trophy, Bike } from "lucide-react";
import { Link } from "wouter";

// 计算距离函数
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function Home() {
  const { user, preferences, hasCompletedOnboarding } = useUser();
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationError, setLocationError] = useState<string>("");
  const [recommendedRoutes, setRecommendedRoutes] = useState<typeof BEIJING_ROUTES>([]);
  const [isLocating, setIsLocating] = useState(true);

  // 获取当前位置
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCurrentLocation({ lat: latitude, lng: longitude });
          setIsLocating(false);
        },
        (error) => {
          console.error("Location error:", error);
          setLocationError("无法获取位置信息");
          setIsLocating(false);
          // 默认使用北京市中心位置
          setCurrentLocation({ lat: 39.9042, lng: 116.4074 });
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    } else {
      setLocationError("浏览器不支持地理定位");
      setIsLocating(false);
      setCurrentLocation({ lat: 39.9042, lng: 116.4074 });
    }
  }, []);

  // 推荐路线
  useEffect(() => {
    if (!currentLocation) return;

    // 计算每条路线与当前位置的距离
    const routesWithDistance = BEIJING_ROUTES.map(route => ({
      ...route,
      distanceFromUser: calculateDistance(
        currentLocation.lat,
        currentLocation.lng,
        route.startPoint.lat,
        route.startPoint.lng
      )
    }));

    // 根据用户偏好排序
    let sortedRoutes = [...routesWithDistance];

    if (preferences) {
      sortedRoutes.sort((a, b) => {
        let scoreA = 0, scoreB = 0;

        // 距离越近分数越高
        scoreA += Math.max(0, 10 - a.distanceFromUser) * 2;
        scoreB += Math.max(0, 10 - b.distanceFromUser) * 2;

        // 骑行类型匹配
        if (preferences.rideType && a.routeType === preferences.rideType) scoreA += 5;
        if (preferences.rideType && b.routeType === preferences.rideType) scoreB += 5;

        // 路线长度匹配
        if (preferences.routeLength) {
          if (preferences.routeLength === "short" && a.distance < 10) scoreA += 3;
          if (preferences.routeLength === "short" && b.distance < 10) scoreB += 3;
          if (preferences.routeLength === "medium" && a.distance >= 10 && a.distance <= 30) scoreA += 3;
          if (preferences.routeLength === "medium" && b.distance >= 10 && b.distance <= 30) scoreB += 3;
          if (preferences.routeLength === "long" && a.distance > 30) scoreA += 3;
          if (preferences.routeLength === "long" && b.distance > 30) scoreB += 3;
        }

        // 路况偏好
        if (preferences.terrainPreference) {
          if (preferences.terrainPreference === "flat" && a.elevationGain < 100) scoreA += 2;
          if (preferences.terrainPreference === "flat" && b.elevationGain < 100) scoreB += 2;
          if (preferences.terrainPreference === "hilly" && a.elevationGain > 200) scoreA += 2;
          if (preferences.terrainPreference === "hilly" && b.elevationGain > 200) scoreB += 2;
        }

        return scoreB - scoreA;
      });
    } else {
      // 没有偏好时按距离排序
      sortedRoutes.sort((a, b) => a.distanceFromUser - b.distanceFromUser);
    }

    setRecommendedRoutes(sortedRoutes.slice(0, 5));
  }, [currentLocation, preferences]);

  // 格式化时间
  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}小时${mins}分钟`;
    }
    return `${mins}分钟`;
  };

  // 格式化距离
  const formatDistance = (km: number) => {
    if (km < 1) {
      return `${Math.round(km * 1000)}米`;
    }
    return `${km.toFixed(1)}公里`;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <Bike className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold">{APP_NAME}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/challenges">
              <Button variant="ghost" size="icon" className="relative">
                <Trophy className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/rooms">
              <Button variant="ghost" size="icon">
                <Users className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/profile">
              <Button variant="ghost" size="icon">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                  {user ? user.name[0] : "我"}
                </div>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="px-4 py-4 pb-24 space-y-6">
        {/* 位置状态 */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="w-4 h-4" />
          {isLocating ? (
            <span>正在定位...</span>
          ) : currentLocation ? (
            <span>已获取当前位置</span>
          ) : (
            <span>{locationError || "定位失败"}</span>
          )}
        </div>

        {/* 快速开始 */}
        <section>
          <h2 className="text-lg font-semibold mb-3">快速开始</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/ride">
              <Card className="bg-primary/10 border-primary/20 cursor-pointer hover:bg-primary/20 transition-colors">
                <CardContent className="p-4 flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center mb-2">
                    <Navigation className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <span className="font-medium">开始骑行</span>
                  <span className="text-xs text-muted-foreground">自由骑行模式</span>
                </CardContent>
              </Card>
            </Link>
            <Link href="/routes">
              <Card className="bg-secondary cursor-pointer hover:bg-secondary/80 transition-colors">
                <CardContent className="p-4 flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center mb-2">
                    <MapPin className="w-6 h-6 text-accent-foreground" />
                  </div>
                  <span className="font-medium">探索路线</span>
                  <span className="text-xs text-muted-foreground">查看全部路线</span>
                </CardContent>
              </Card>
            </Link>
          </div>
        </section>

        {/* 推荐路线 */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">为你推荐</h2>
            <Link href="/routes">
              <Button variant="ghost" size="sm">查看全部</Button>
            </Link>
          </div>

          {recommendedRoutes.length === 0 ? (
            <Card className="bg-secondary">
              <CardContent className="p-6 text-center">
                <p className="text-muted-foreground">正在为你寻找附近的骑行路线...</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {recommendedRoutes.map((route) => {
                const difficulty = DIFFICULTY_LEVELS[route.difficulty as keyof typeof DIFFICULTY_LEVELS];
                return (
                  <Link key={route.id} href={`/route/${route.id}`}>
                    <Card className="cursor-pointer hover:bg-secondary/50 transition-colors overflow-hidden">
                      <CardContent className="p-0">
                        <div className="flex">
                          {/* 路线信息 */}
                          <div className="flex-1 p-4">
                            <div className="flex items-start justify-between mb-2">
                              <h3 className="font-semibold text-base">{route.name}</h3>
                              <span
                                className="text-xs px-2 py-0.5 rounded-full"
                                style={{ backgroundColor: `${difficulty.color}20`, color: difficulty.color }}
                              >
                                {difficulty.label}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground mb-3 line-clamp-1">
                              {route.description}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <TrendingUp className="w-3.5 h-3.5" />
                                {route.distance}公里
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {formatTime(route.estimatedTime)}
                              </span>
                              {(route as { distanceFromUser?: number }).distanceFromUser !== undefined && (
                                <span className="flex items-center gap-1 text-primary">
                                  <MapPin className="w-3.5 h-3.5" />
                                  距你{formatDistance((route as { distanceFromUser: number }).distanceFromUser)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* 挑战和活动 */}
        <section>
          <h2 className="text-lg font-semibold mb-3">热门挑战</h2>
          <div className="grid grid-cols-1 gap-3">
            <Card className="bg-gradient-to-r from-orange-500/20 to-red-500/20 border-orange-500/30">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-orange-500 flex items-center justify-center">
                    <Flame className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">征服妙峰山</h3>
                    <p className="text-sm text-muted-foreground">完成妙峰山爬坡挑战</p>
                  </div>
                  <Link href="/challenges">
                    <Button size="sm">去挑战</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      {/* 底部导航 */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-md border-t border-border safe-bottom">
        <div className="flex items-center justify-around py-2">
          <Link href="/">
            <Button variant="ghost" className="flex flex-col items-center gap-1 h-auto py-2">
              <Navigation className="w-5 h-5" />
              <span className="text-xs">首页</span>
            </Button>
          </Link>
          <Link href="/routes">
            <Button variant="ghost" className="flex flex-col items-center gap-1 h-auto py-2">
              <MapPin className="w-5 h-5" />
              <span className="text-xs">路线</span>
            </Button>
          </Link>
          <Link href="/ride">
            <Button className="flex flex-col items-center gap-1 h-auto py-2 px-6 rounded-full">
              <Bike className="w-6 h-6" />
            </Button>
          </Link>
          <Link href="/records">
            <Button variant="ghost" className="flex flex-col items-center gap-1 h-auto py-2">
              <TrendingUp className="w-5 h-5" />
              <span className="text-xs">记录</span>
            </Button>
          </Link>
          <Link href="/profile">
            <Button variant="ghost" className="flex flex-col items-center gap-1 h-auto py-2">
              <div className="w-5 h-5 rounded-full bg-secondary flex items-center justify-center text-xs">
                {user ? user.name[0] : "我"}
              </div>
              <span className="text-xs">我的</span>
            </Button>
          </Link>
        </div>
      </nav>
    </div>
  );
}
