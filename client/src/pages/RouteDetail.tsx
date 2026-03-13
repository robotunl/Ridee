import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BEIJING_ROUTES, DIFFICULTY_LEVELS } from "@/const";
import { MapPin, Clock, TrendingUp, Mountain, Star, ChevronLeft, Navigation, Share2, Flag } from "lucide-react";
import { Link, useParams } from "wouter";
import { toast } from "sonner";

export default function RouteDetail() {
  const params = useParams();
  const routeId = parseInt(params.id || "0");
  const route = BEIJING_ROUTES.find(r => r.id === routeId);
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);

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

  if (!route) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground">路线不存在</p>
            <Link href="/routes">
              <Button className="mt-4">返回路线列表</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const difficulty = DIFFICULTY_LEVELS[route.difficulty as keyof typeof DIFFICULTY_LEVELS];

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}小时${mins}分钟` : `${mins}分钟`;
  };

  const handleStartNavigation = () => {
    toast.success("开始导航", {
      description: `正在规划前往「${route.name}」的路线`,
    });
  };

  const handleShare = () => {
    toast.success("分享成功", {
      description: "路线信息已复制到剪贴板",
    });
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/routes">
              <Button variant="ghost" size="icon">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-lg font-semibold truncate max-w-[200px]">{route.name}</h1>
          </div>
          <Button variant="ghost" size="icon" onClick={handleShare}>
            <Share2 className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* 地图占位区域 */}
      <div className="relative h-48 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
        <div className="text-center">
          <MapPin className="w-12 h-12 mx-auto mb-2 text-primary" />
          <p className="text-sm text-muted-foreground">地图区域</p>
        </div>
        {/* 难度标签 */}
        <div
          className="absolute top-4 right-4 px-3 py-1 rounded-full text-sm font-medium"
          style={{ backgroundColor: `${difficulty.color}30`, color: difficulty.color }}
        >
          {difficulty.label}
        </div>
      </div>

      <main className="px-4 py-4 space-y-4">
        {/* 基本信息 */}
        <div>
          <h2 className="text-2xl font-bold mb-2">{route.name}</h2>
          <p className="text-muted-foreground">{route.description}</p>
        </div>

        {/* 数据卡片 */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="bg-secondary">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <TrendingUp className="w-6 h-6 mb-2 text-primary" />
              <span className="text-2xl font-bold">{route.distance}</span>
              <span className="text-xs text-muted-foreground">公里</span>
            </CardContent>
          </Card>
          <Card className="bg-secondary">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <Clock className="w-6 h-6 mb-2 text-primary" />
              <span className="text-2xl font-bold">{formatTime(route.estimatedTime)}</span>
              <span className="text-xs text-muted-foreground">预计用时</span>
            </CardContent>
          </Card>
          <Card className="bg-secondary">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <Mountain className="w-6 h-6 mb-2 text-primary" />
              <span className="text-2xl font-bold">{route.elevationGain}</span>
              <span className="text-xs text-muted-foreground">爬升(米)</span>
            </CardContent>
          </Card>
          <Card className="bg-secondary">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <Star className="w-6 h-6 mb-2 text-primary" />
              <span className="text-2xl font-bold">{route.sceneryRating}</span>
              <span className="text-xs text-muted-foreground">风景评分</span>
            </CardContent>
          </Card>
        </div>

        {/* 标签 */}
        <div>
          <h3 className="font-semibold mb-2">路线标签</h3>
          <div className="flex flex-wrap gap-2">
            {route.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full bg-secondary text-sm"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* 起点信息 */}
        <Card className="bg-secondary">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                <Flag className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <h3 className="font-semibold">起点</h3>
                <p className="text-sm text-muted-foreground">
                  纬度: {route.startPoint.lat.toFixed(4)}, 经度: {route.startPoint.lng.toFixed(4)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 注意事项 */}
        <Card className="bg-yellow-500/10 border-yellow-500/30">
          <CardContent className="p-4">
            <h3 className="font-semibold mb-2 text-yellow-500">骑行提示</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• 出发前请检查自行车状况</li>
              <li>• 佩戴头盔，注意安全</li>
              <li>• 携带充足的水和补给</li>
              <li>• 遵守交通规则</li>
            </ul>
          </CardContent>
        </Card>
      </main>

      {/* 底部操作栏 */}
      <div className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-md border-t border-border p-4 safe-bottom">
        <div className="flex gap-3">
          <Link href={`/ride?routeId=${route.id}`} className="flex-1">
            <Button className="w-full" size="lg" onClick={handleStartNavigation}>
              <Navigation className="w-5 h-5 mr-2" />
              开始导航
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
