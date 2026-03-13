import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, Trophy, Flame, Clock, Users, Medal, Star } from "lucide-react";
import { Link } from "wouter";

// 模拟挑战数据
const CHALLENGES = [
  {
    id: 1,
    name: "征服妙峰山",
    description: "完成妙峰山爬坡挑战，累计爬升850米",
    type: "route",
    target: 1,
    progress: 0,
    reward: "妙峰山征服者",
    difficulty: "hard",
    participants: 128,
    endDate: "2026-04-30",
  },
  {
    id: 2,
    name: "环三环挑战",
    description: "完成三环环线骑行，距离48公里",
    type: "route",
    target: 1,
    progress: 1,
    reward: "三环骑士",
    difficulty: "medium",
    participants: 256,
    endDate: "2026-04-30",
    completed: true,
  },
  {
    id: 3,
    name: "月度骑行达人",
    description: "本月累计骑行100公里",
    type: "distance",
    target: 100,
    progress: 86.4,
    reward: "月度达人",
    difficulty: "easy",
    participants: 512,
    endDate: "2026-03-31",
  },
  {
    id: 4,
    name: "早起鸟儿",
    description: "在早上6点前完成5次骑行",
    type: "count",
    target: 5,
    progress: 2,
    reward: "早起达人",
    difficulty: "easy",
    participants: 89,
    endDate: "2026-04-30",
  },
];

export default function Challenges() {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-500/20 text-green-500";
      case "medium":
        return "bg-yellow-500/20 text-yellow-500";
      case "hard":
        return "bg-red-500/20 text-red-500";
      default:
        return "bg-secondary";
    }
  };

  const getDifficultyText = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "简单";
      case "medium":
        return "中等";
      case "hard":
        return "困难";
      default:
        return difficulty;
    }
  };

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
          <h1 className="text-lg font-semibold">挑战</h1>
        </div>
      </header>

      {/* 我的成就概览 */}
      <div className="px-4 py-4">
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-yellow-500/30 flex items-center justify-center">
                <Trophy className="w-8 h-8 text-yellow-500" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">我的成就</h2>
                <p className="text-muted-foreground">已完成 1 个挑战</p>
                <div className="flex items-center gap-1 mt-1">
                  <Medal className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm">三环骑士</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 挑战列表 */}
      <main className="px-4 space-y-3">
        <h2 className="text-lg font-semibold mb-3">进行中</h2>
        {CHALLENGES.map((challenge) => (
          <Card key={challenge.id} className={`bg-card overflow-hidden ${challenge.completed ? 'border-green-500/50' : ''}`}>
            <CardContent className="p-4">
              {/* 头部 */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold">{challenge.name}</h3>
                    {challenge.completed && (
                      <span className="px-2 py-0.5 rounded-full bg-green-500/20 text-green-500 text-xs">
                        已完成
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{challenge.description}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs ${getDifficultyColor(challenge.difficulty)}`}>
                  {getDifficultyText(challenge.difficulty)}
                </span>
              </div>

              {/* 进度 */}
              <div className="mb-3">
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-muted-foreground">进度</span>
                  <span className="font-medium">
                    {challenge.type === "distance"
                      ? `${challenge.progress}/${challenge.target}公里`
                      : `${challenge.progress}/${challenge.target}次`}
                  </span>
                </div>
                <Progress
                  value={(challenge.progress / challenge.target) * 100}
                  className="h-2"
                />
              </div>

              {/* 底部信息 */}
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Users className="w-4 h-4" />
                    {challenge.participants}人参与
                  </span>
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    截止 {challenge.endDate.slice(5)}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-yellow-500">
                  <Star className="w-4 h-4" />
                  <span>{challenge.reward}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </main>
    </div>
  );
}
