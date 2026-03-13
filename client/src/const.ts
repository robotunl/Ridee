// 应用常量配置
export const APP_NAME = "骑行导航";

// 骑行类型选项
export const RIDE_TYPES = [
  { value: "leisure", label: "休闲骑", icon: "🚴", description: "轻松骑行，享受风景" },
  { value: "training", label: "训练骑", icon: "⚡", description: "提升体能，挑战自我" },
  { value: "scenic", label: "风景骑", icon: "🌄", description: "探索美景，拍照打卡" },
  { value: "urban", label: "城市探索", icon: "🏙️", description: "穿梭城市，发现宝藏" },
];

// 路线长度选项
export const ROUTE_LENGTHS = [
  { value: "short", label: "短距离", range: "5-10km", icon: "📍" },
  { value: "medium", label: "中距离", range: "10-30km", icon: "🛣️" },
  { value: "long", label: "长距离", range: "30km+", icon: "🗺️" },
];

// 路况偏好选项
export const TERRAIN_PREFERENCES = [
  { value: "flat", label: "平坦道路", icon: "➖", description: "轻松无压力" },
  { value: "mixed", label: "混合地形", icon: "〰️", description: "略有起伏" },
  { value: "hilly", label: "有挑战性", icon: "📈", description: "爬坡挑战" },
];

// 风景偏好选项
export const SCENERY_PREFERENCES = [
  { value: "urban", label: "城市景观", icon: "🏢", description: "现代都市风光" },
  { value: "nature", label: "自然风光", icon: "🌳", description: "绿树成荫" },
  { value: "cultural", label: "人文景点", icon: "🏛️", description: "历史与文化" },
];

// 难度等级
export const DIFFICULTY_LEVELS = {
  easy: { label: "简单", color: "#22c55e" },
  medium: { label: "中等", color: "#f59e0b" },
  hard: { label: "困难", color: "#ef4444" },
};

// 北京地区预设路线
export const BEIJING_ROUTES = [
  {
    id: 1,
    name: "三环环线",
    description: "环绕北京三环，体验城市脉搏",
    distance: 48,
    estimatedTime: 150,
    elevationGain: 120,
    difficulty: "easy",
    routeType: "urban",
    sceneryRating: 3.5,
    startPoint: { lat: 39.9042, lng: 116.4074 },
    tags: ["城市", "平坦", "热门"],
  },
  {
    id: 2,
    name: "二环护城河",
    description: "沿护城河骑行，感受老北京韵味",
    distance: 33,
    estimatedTime: 100,
    elevationGain: 80,
    difficulty: "easy",
    routeType: "cultural",
    sceneryRating: 4.2,
    startPoint: { lat: 39.9289, lng: 116.3975 },
    tags: ["历史", "文化", "平坦"],
  },
  {
    id: 3,
    name: "奥林匹克森林公园",
    description: "城市绿肺，天然氧吧",
    distance: 10,
    estimatedTime: 35,
    elevationGain: 30,
    difficulty: "easy",
    routeType: "scenic",
    sceneryRating: 4.5,
    startPoint: { lat: 40.0145, lng: 116.3914 },
    tags: ["自然", "休闲", "短途"],
  },
  {
    id: 4,
    name: "长安街东西贯穿",
    description: "从东到西，穿越北京中轴线",
    distance: 15,
    estimatedTime: 45,
    elevationGain: 50,
    difficulty: "easy",
    routeType: "urban",
    sceneryRating: 4.0,
    startPoint: { lat: 39.9055, lng: 116.3976 },
    tags: ["地标", "城市", "夜景"],
  },
  {
    id: 5,
    name: "妙峰山爬坡",
    description: "挑战北京经典爬坡路线",
    distance: 20,
    estimatedTime: 120,
    elevationGain: 850,
    difficulty: "hard",
    routeType: "training",
    sceneryRating: 4.3,
    startPoint: { lat: 40.0321, lng: 116.1356 },
    tags: ["爬坡", "挑战", "风景"],
  },
  {
    id: 6,
    name: "首钢园-永定河",
    description: "工业风与河景的完美结合",
    distance: 25,
    estimatedTime: 80,
    elevationGain: 100,
    difficulty: "medium",
    routeType: "scenic",
    sceneryRating: 4.1,
    startPoint: { lat: 39.9061, lng: 116.1633 },
    tags: ["工业风", "河景", "摄影"],
  },
];
