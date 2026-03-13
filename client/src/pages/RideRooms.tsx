import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ChevronLeft, Users, Plus, Lock, MapPin, Clock, Bike } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";

// 模拟房间数据
const MOCK_ROOMS = [
  {
    id: 1,
    name: "周末三环骑行",
    host: "骑行达人",
    routeName: "三环环线",
    members: 3,
    maxMembers: 10,
    hasPassword: false,
    status: "waiting",
  },
  {
    id: 2,
    name: "奥森晨骑",
    host: "早起鸟儿",
    routeName: "奥林匹克森林公园",
    members: 5,
    maxMembers: 8,
    hasPassword: true,
    status: "waiting",
  },
  {
    id: 3,
    name: "妙峰山挑战",
    host: "爬坡王",
    routeName: "妙峰山爬坡",
    members: 2,
    maxMembers: 6,
    hasPassword: false,
    status: "waiting",
  },
];

export default function RideRooms() {
  const [rooms] = useState(MOCK_ROOMS);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const handleJoinRoom = (room: typeof MOCK_ROOMS[0]) => {
    if (room.hasPassword) {
      toast.info("该房间需要密码");
    } else {
      toast.success(`已加入「${room.name}」`);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-6">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-lg font-semibold">组队骑行</h1>
          </div>
          <Button size="sm" onClick={() => setShowCreateModal(true)}>
            <Plus className="w-4 h-4 mr-1" />
            创建
          </Button>
        </div>
      </header>

      {/* 房间列表 */}
      <main className="px-4 py-4 space-y-3">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">可加入的房间</h2>
          <span className="text-sm text-muted-foreground">{rooms.length} 个房间</span>
        </div>

        {rooms.map((room) => (
          <Card key={room.id} className="bg-card hover:bg-secondary/50 transition-colors">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold">{room.name}</h3>
                    {room.hasPassword && <Lock className="w-4 h-4 text-muted-foreground" />}
                  </div>
                  <p className="text-sm text-muted-foreground">房主: {room.host}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 text-sm">
                    <Users className="w-4 h-4" />
                    <span>{room.members}/{room.maxMembers}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                <MapPin className="w-4 h-4" />
                <span>{room.routeName}</span>
              </div>

              <Button
                className="w-full"
                variant={room.members >= room.maxMembers ? "outline" : "default"}
                disabled={room.members >= room.maxMembers}
                onClick={() => handleJoinRoom(room)}
              >
                {room.members >= room.maxMembers ? "已满员" : "加入房间"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </main>

      {/* 创建房间弹窗 */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardContent className="p-4">
              <h2 className="text-lg font-semibold mb-4">创建骑行房间</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">房间名称</label>
                  <Input placeholder="输入房间名称" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">选择路线</label>
                  <Input placeholder="搜索路线..." />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">房间密码（可选）</label>
                  <Input type="password" placeholder="设置密码" />
                </div>
                <div className="flex gap-3 pt-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setShowCreateModal(false)}
                  >
                    取消
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={() => {
                      toast.success("房间创建成功");
                      setShowCreateModal(false);
                    }}
                  >
                    创建
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
