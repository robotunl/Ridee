import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BEIJING_ROUTES } from "@/const";
import { Play, Pause, Square, MapPin, Navigation, Clock, TrendingUp, Zap, Flame } from "lucide-react";
import { Link, useSearch } from "wouter";
import { toast } from "sonner";

interface TrackPoint {
  lat: number;
  lng: number;
  timestamp: string;
  speed?: number;
}

interface RideStats {
  distance: number;
  time: number;
  avgSpeed: number;
  maxSpeed: number;
  calories: number;
}

export default function Ride() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const routeId = params.get("routeId");
  const route = routeId ? BEIJING_ROUTES.find(r => r.id === parseInt(routeId)) : null;

  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [trackPoints, setTrackPoints] = useState<TrackPoint[]>([]);
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [stats, setStats] = useState<RideStats>({
    distance: 0,
    time: 0,
    avgSpeed: 0,
    maxSpeed: 0,
    calories: 0,
  });

  const watchIdRef = useRef<number | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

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

  // 开始记录
  const startRecording = () => {
    if (!navigator.geolocation) {
      toast.error("您的浏览器不支持地理定位");
      return;
    }

    setIsRecording(true);
    setIsPaused(false);
    setStartTime(new Date());

    // 开始计时
    intervalRef.current = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);

    // 开始追踪位置
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, speed } = position.coords;
        const newPoint: TrackPoint = {
          lat: latitude,
          lng: longitude,
          timestamp: new Date().toISOString(),
          speed: speed ? speed * 3.6 : undefined, // 转换为 km/h
        };

        setCurrentLocation({ lat: latitude, lng: longitude });
        setTrackPoints(prev => {
          const newPoints = [...prev, newPoint];

          // 更新统计数据
          if (prev.length > 0) {
            const lastPoint = prev[prev.length - 1];
            const segmentDistance = calculateDistance(
              lastPoint.lat, lastPoint.lng,
              newPoint.lat, newPoint.lng
            );

            setStats(currentStats => {
              const newDistance = currentStats.distance + segmentDistance;
              const newTime = elapsedTime / 3600; // 转换为小时
              const newAvgSpeed = newTime > 0 ? newDistance / newTime : 0;
              const newMaxSpeed = Math.max(currentStats.maxSpeed, newPoint.speed || 0);
              const newCalories = Math.round(newDistance * 30); // 粗略估算

              return {
                distance: newDistance,
                time: elapsedTime,
                avgSpeed: newAvgSpeed,
                maxSpeed: newMaxSpeed,
                calories: newCalories,
              };
            });
          }

          return newPoints;
        });
      },
      (error) => {
        console.error("Location error:", error);
        toast.error("无法获取位置信息");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );

    toast.success("开始记录", {
      description: route ? `正在记录「${route.name}」骑行` : "自由骑行模式",
    });
  };

  // 暂停记录
  const pauseRecording = () => {
    setIsPaused(true);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    toast.info("已暂停记录");
  };

  // 继续记录
  const resumeRecording = () => {
    setIsPaused(false);
    intervalRef.current = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, speed } = position.coords;
        const newPoint: TrackPoint = {
          lat: latitude,
          lng: longitude,
          timestamp: new Date().toISOString(),
          speed: speed ? speed * 3.6 : undefined,
        };
        setCurrentLocation({ lat: latitude, lng: longitude });
        setTrackPoints(prev => [...prev, newPoint]);
      },
      (error) => console.error("Location error:", error),
      { enableHighAccuracy: true }
    );
    toast.info("继续记录");
  };

  // 结束记录
  const stopRecording = () => {
    setIsRecording(false);
    setIsPaused(false);

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    toast.success("骑行结束", {
      description: `骑行距离: ${stats.distance.toFixed(2)}公里，用时: ${formatTime(elapsedTime)}`,
    });

    // 这里可以保存记录到后端
    // 然后跳转到记录详情页
  };

  // 格式化时间
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // 清理
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
    };
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <Navigation className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-lg font-semibold">
            {route ? route.name : "自由骑行"}
          </h1>
          <Button variant="ghost" size="icon">
            <MapPin className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* 地图区域 */}
      <div className="flex-1 bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center relative">
        {currentLocation ? (
          <div className="text-center">
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4 animate-pulse">
              <MapPin className="w-10 h-10 text-primary" />
            </div>
            <p className="text-muted-foreground">
              {currentLocation.lat.toFixed(4)}, {currentLocation.lng.toFixed(4)}
            </p>
            {isRecording && !isPaused && (
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/20 text-red-500">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                正在记录
              </div>
            )}
            {isPaused && (
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/20 text-yellow-500">
                <Pause className="w-4 h-4" />
                已暂停
              </div>
            )}
          </div>
        ) : (
          <div className="text-center">
            <MapPin className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">等待GPS信号...</p>
          </div>
        )}
      </div>

      {/* 数据面板 */}
      <div className="bg-card border-t border-border">
        {/* 主要数据 */}
        <div className="grid grid-cols-3 gap-4 p-4">
          <div className="text-center">
            <div className="text-3xl font-bold">{stats.distance.toFixed(2)}</div>
            <div className="text-xs text-muted-foreground">公里</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold">{formatTime(elapsedTime)}</div>
            <div className="text-xs text-muted-foreground">用时</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold">{stats.avgSpeed.toFixed(1)}</div>
            <div className="text-xs text-muted-foreground">km/h</div>
          </div>
        </div>

        {/* 次要数据 */}
        <div className="grid grid-cols-2 gap-4 px-4 pb-4">
          <Card className="bg-secondary">
            <CardContent className="p-3 flex items-center gap-3">
              <Zap className="w-5 h-5 text-yellow-500" />
              <div>
                <div className="text-lg font-semibold">{stats.maxSpeed.toFixed(1)}</div>
                <div className="text-xs text-muted-foreground">最高速度 km/h</div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-secondary">
            <CardContent className="p-3 flex items-center gap-3">
              <Flame className="w-5 h-5 text-orange-500" />
              <div>
                <div className="text-lg font-semibold">{stats.calories}</div>
                <div className="text-xs text-muted-foreground">千卡</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 控制按钮 */}
        <div className="p-4 border-t border-border safe-bottom">
          {!isRecording ? (
            <Button className="w-full" size="lg" onClick={startRecording}>
              <Play className="w-5 h-5 mr-2" />
              开始骑行
            </Button>
          ) : (
            <div className="flex gap-3">
              {isPaused ? (
                <Button className="flex-1" size="lg" onClick={resumeRecording}>
                  <Play className="w-5 h-5 mr-2" />
                  继续
                </Button>
              ) : (
                <Button variant="outline" className="flex-1" size="lg" onClick={pauseRecording}>
                  <Pause className="w-5 h-5 mr-2" />
                  暂停
                </Button>
              )}
              <Button variant="destructive" className="flex-1" size="lg" onClick={stopRecording}>
                <Square className="w-5 h-5 mr-2" />
                结束
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
