import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BEIJING_ROUTES, DIFFICULTY_LEVELS } from "@/const";
import { MapPin, Clock, TrendingUp, Mountain, Search, ChevronLeft, Filter } from "lucide-react";
import { Link } from "wouter";

export default function Routes() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null);
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);

  // 获取当前位置
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        () => {
          setCurrentLocation({ lat: 39.9042, lng: 116.4074 });
        }
      );
    }
  }, []);

  // 计算距离
  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // 过滤路线
  const filteredRoutes = BEIJING_ROUTES.filter((route) => {
    const matchesSearch = route.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      route.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      route.tags.some(tag => tag.includes(searchQuery));
    const matchesDifficulty = selectedDifficulty ? route.difficulty === selectedDifficulty : true;
    return matchesSearch && matchesDifficulty;
  }).map(route => ({
    ...route,
    distanceFromUser: currentLocation
      ? calculateDistance(currentLocation.lat, currentLocation.lng, route.startPoint.lat, route.startPoint.lng)
      : null,
  })).sort((a, b) => (a.distanceFromUser || 0) - (b.distanceFromUser || 0));

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}小时${mins}分钟` : `${mins}分钟`;
  };

  const formatDistance = (km: number) => {
    return km < 1 ? `${Math.round(km * 1000)}米` : `${km.toFixed(1)}公里`;
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="flex items-center gap-3 px-4 py-3">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-lg font-semibold">探索路线</h1>
        </div>
      </header>

      {/* 搜索栏 */}
      <div className="px-4 py-3 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="搜索路线名称、标签..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* 难度筛选 */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          <Filter className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          <Button
            variant={selectedDifficulty === null ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedDifficulty(null)}
          >
            全部
          </Button>
          {Object.entries(DIFFICULTY_LEVELS).map(([key, { label }]) => (
            <Button
              key={key}
              variant={selectedDifficulty === key ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedDifficulty(key)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {/* 路线列表 */}
      <main className="px-4 space-y-3">
        {filteredRoutes.length === 0 ? (
          <Card className="bg-secondary">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">没有找到符合条件的路线</p>
            </CardContent>
          </Card>
        ) : (
          filteredRoutes.map((route) => {
            const difficulty = DIFFICULTY_LEVELS[route.difficulty as keyof typeof DIFFICULTY_LEVELS];
            return (
              <Link key={route.id} href={`/route/${route.id}`}>
                <Card className="cursor-pointer hover:bg-secondary/50 transition-colors overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-lg">{route.name}</h3>
                      <span
                        className="text-xs px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: `${difficulty.color}20`, color: difficulty.color }}
                      >
                        {difficulty.label}
                      </span>
                    </div>

                    <p className="text-sm text-muted-foreground mb-3">{route.description}</p>

                    {/* 标签 */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {route.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* 路线数据 */}
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <TrendingUp className="w-4 h-4" />
                        {route.distance}公里
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {formatTime(route.estimatedTime)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Mountain className="w-4 h-4" />
                        {route.elevationGain}米
                      </span>
                    </div>

                    {/* 距离信息 */}
                    {route.distanceFromUser !== null && (
                      <div className="mt-3 pt-3 border-t border-border">
                        <span className="flex items-center gap-1 text-sm text-primary">
                          <MapPin className="w-4 h-4" />
                          距离你 {formatDistance(route.distanceFromUser)}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            );
          })
        )}
      </main>
    </div>
  );
}
