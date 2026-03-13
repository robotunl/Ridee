import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, TrendingUp, Zap, Flame, ChevronLeft, Calendar, MapPin } from "lucide-react";
import { Link } from "wouter";

// 模拟骑行记录数据
const MOCK_RECORDS = [
  {
    id: 1,
    routeName: "三环环线",
    date: "2026-03-10",
    distance: 48.5,
    time: 9200,
    avgSpeed: 18.9,
    maxSpeed: 35.2,
    calories: 1450,
  },
  {
    id: 2,
    routeName: "奥林匹克森林公园",
    date: "2026-03-08",
    distance: 12.3,
    time: 2400,
    avgSpeed: 18.4,
    maxSpeed: 28.5,
    calories: 380,
  },
  {
    id: 3,
    routeName: "自由骑行",
    date: "2026-03-05",
    distance: 25.6,
    time: 4800,
    avgSpeed: 19.2,
    maxSpeed: 32.1,
    calories: 780,
  },
];

export default function Records() {
  const [records] = useState(MOCK_RECORDS);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}小时${mins}分钟`;
    }
    return `${mins}分钟`;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  };

  // 计算总统计数据
  const totalStats = records.reduce(
    (acc, record) => ({
      distance: acc.distance + record.distance,
      time: acc.time + record.time,
      calories: acc.calories + record.calories,
      count: acc.count + 1,
    }),
    { distance: 0, time: 0, calories: 0, count: 0 }
  );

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
          <h1 className="text-lg font-semibold">骑行记录</h1>
        </div>
      </header>

      {/* 总统计 */}
      <div className="px-4 py-4">
        <Card className="bg-gradient-to-br from-primary/20 to-accent/20">
          <CardContent className="p-4">
            <h2 className="text-sm text-muted-foreground mb-3">累计骑行</h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold">{totalStats.distance.toFixed(1)}</div>
                <div className="text-xs text-muted-foreground">公里</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{totalStats.count}</div>
                <div className="text-xs text-muted-foreground">次</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{totalStats.calories}</div>
                <div className="text-xs text-muted-foreground">千卡</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 记录列表 */}
      <main className="px-4 space-y-3">
        <h2 className="text-lg font-semibold mb-3">最近记录</h2>
        {records.map((record) => (
          <Card key={record.id} className="bg-card hover:bg-secondary/50 transition-colors">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold">{record.routeName}</h3>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(record.date)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-primary">{record.distance.toFixed(1)} km</div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 text-sm">
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="w-3.5 h-3.5" />
                  {formatTime(record.time)}
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {record.avgSpeed.toFixed(1)} km/h
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Zap className="w-3.5 h-3.5" />
                  {record.maxSpeed.toFixed(1)} km/h
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Flame className="w-3.5 h-3.5" />
                  {record.calories} 千卡
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </main>
    </div>
  );
}
