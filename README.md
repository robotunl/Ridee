# 骑行导航 (Cycling Navigator)

一个面向骑行爱好者的移动端骑行导航与记录应用，采用深色模式为主的简洁设计风格。核心功能是**智能位置感知路线推荐**——根据用户当前位置自动匹配附近的优质骑行路线，并提供导航和骑行记录功能。

## 预览地址

http://cycling-navigator-preview.shixi.wegent.intra.weibo.com/

## 技术栈

- **前端**: React 19 + Vite + TailwindCSS + tRPC Client
- **后端**: Express + tRPC Server
- **数据库**: MySQL + Drizzle ORM

## 核心功能

### 1. 用户偏好设置（首次注册）
- **泡泡UI风格偏好选择**：新用户注册后进入偏好设置页面
- 可选择的偏好维度：
  - 骑行类型：休闲骑/训练骑/风景骑/城市探索
  - 路线长度：短距离(5-10km)/中距离(10-30km)/长距离(30km+)
  - 路况偏好：平坦道路/有挑战性爬坡/混合地形
  - 风景偏好：城市景观/自然风光/人文景点
- 偏好可随时在设置中修改，影响路线推荐算法

### 2. 智能路线推荐
- **基于GPS位置的自动匹配**：打开应用即获取当前位置
- 显示附近3-5条推荐路线，按匹配度排序
- 每条路线展示：名称、距离、预计用时、难度、风景评分、爬升高度
- 路线详情页：路线图预览、海拔剖面图、途经点、用户评分

### 3. 路线导航模式
- 选择路线后进入导航界面
- 实时语音/视觉导航指引
- 偏离路线提醒和重新规划
- 支持暂停/继续导航

### 4. 骑行记录功能
- **自动记录触发**：进入路线道路后开始记录（或手动开始）
- 记录数据：
  - 实时速度、平均速度、最大速度
  - 骑行距离、用时
  - 轨迹地图（GPS路径）
  - 爬升高度/海拔变化
  - 消耗卡路里估算
- 骑行中界面：大字显示当前速度、骑行时间、已骑距离
- 支持随时结束记录

### 5. 挑战模式
- 预设挑战路线（如"征服妙峰山"、"环三环挑战"）
- 挑战目标：完成时间、完成次数
- 挑战完成徽章/成就

### 6. 组队骑行
- 创建骑行房间/加入他人房间
- 实时位置共享（同队成员可见）
- 队伍聊天功能
- 集体导航（统一路线）

### 7. 基础分享功能
- 骑行完成后生成数据卡片
- 分享内容：轨迹地图、骑行数据、路线信息
- 支持保存图片/分享到社交平台

## 数据库 Schema

### 用户相关
- `users` - 用户基础信息
- `user_preferences` - 用户偏好设置

### 路线相关
- `routes` - 骑行路线信息

### 骑行记录
- `ride_records` - 骑行记录数据

### 挑战系统
- `challenges` - 挑战任务
- `user_challenges` - 用户挑战进度

### 组队骑行
- `ride_rooms` - 骑行房间
- `room_members` - 房间成员

## API 端点

### 用户
- `users.list` - 获取所有用户
- `users.get` - 获取单个用户
- `users.create` - 创建用户

### 偏好设置
- `preferences.get` - 获取用户偏好
- `preferences.save` - 保存用户偏好

### 路线
- `routes.list` - 获取所有路线
- `routes.get` - 获取单个路线
- `routes.getNearby` - 获取附近路线
- `routes.recommend` - 智能推荐路线

### 骑行记录
- `rideRecords.list` - 获取用户骑行记录
- `rideRecords.start` - 开始骑行记录
- `rideRecords.update` - 更新骑行记录
- `rideRecords.end` - 结束骑行记录

### 挑战
- `challenges.list` - 获取所有挑战
- `challenges.getUserChallenges` - 获取用户挑战进度

### 组队
- `rideRooms.list` - 获取房间列表
- `rideRooms.create` - 创建房间
- `rideRooms.join` - 加入房间

## 北京预设路线

1. **三环环线** - 约48km，城市景观，平坦
2. **二环护城河** - 约33km，历史文化，平坦
3. **奥林匹克森林公园环线** - 约10km，自然风光，平坦
4. **长安街东西贯穿** - 约15km，城市地标，平坦
5. **妙峰山爬坡** - 约20km，山地挑战，高难度
6. **首钢园-永定河** - 约25km，工业风+河景，中等难度

## 本地开发

### 环境要求
- Node.js 18+
- MySQL

### 安装依赖
```bash
npm install
```

### 环境变量
创建 `.env` 文件：
```env
DATABASE_URL=mysql://root:root@10.217.11.213:23306/cycling_navigator
APP_PORT=8912
VITE_APP_ID=cycling-navigator
VITE_BASE_PATH=/shixi/cycling-navigator
```

### 启动开发服务器
```bash
npm run dev
```

### 访问
http://10.36.26.10:8912

## 构建

```bash
npm run build
```

## 项目结构

```
cycling-navigator/
├── client/              # 前端代码
│   ├── src/
│   │   ├── components/  # UI组件
│   │   ├── contexts/    # React上下文
│   │   ├── pages/       # 页面组件
│   │   ├── const.ts     # 常量定义
│   │   └── App.tsx      # 应用入口
├── server/              # 后端代码
│   ├── routers.ts       # tRPC路由
│   ├── db.ts            # 数据库操作
│   └── _core/           # 核心服务
├── drizzle/             # 数据库Schema
│   └── schema.ts
└── dist/                # 构建输出
```

## UI设计特点

- **深色主题**：深色背景 + 青色/橙色高对比度强调色
- **简洁风格**：大字体、清晰的信息层级、减少视觉干扰
- **骑行中界面**：核心数据突出显示，支持单手操作
- **泡泡UI**：偏好选择采用可点击的圆形标签/卡片
- **移动端优先**：响应式设计，适配各种手机屏幕
