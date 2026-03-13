import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, json, boolean } from "drizzle-orm/mysql-core";

/**
 * 用户表 - 基础用户信息
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * 用户偏好设置表
 */
export const userPreferences = mysqlTable("user_preferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  // 骑行类型偏好: leisure(休闲骑), training(训练骑), scenic(风景骑), urban(城市探索)
  rideType: varchar("rideType", { length: 50 }),
  // 路线长度偏好: short(5-10km), medium(10-30km), long(30km+)
  routeLength: varchar("routeLength", { length: 50 }),
  // 路况偏好: flat(平坦), hilly(有爬坡), mixed(混合)
  terrainPreference: varchar("terrainPreference", { length: 50 }),
  // 风景偏好: urban(城市), nature(自然), cultural(人文)
  sceneryPreference: varchar("sceneryPreference", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserPreference = typeof userPreferences.$inferSelect;
export type InsertUserPreference = typeof userPreferences.$inferInsert;

/**
 * 骑行路线表
 */
export const routes = mysqlTable("routes", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  // 路线类型: leisure, training, scenic, urban
  routeType: varchar("routeType", { length: 50 }),
  // 难度等级: easy, medium, hard
  difficulty: varchar("difficulty", { length: 50 }),
  // 总距离(公里)
  distance: decimal("distance", { precision: 10, scale: 2 }),
  // 预计用时(分钟)
  estimatedTime: int("estimatedTime"),
  // 爬升高度(米)
  elevationGain: int("elevationGain"),
  // 风景评分(1-5)
  sceneryRating: decimal("sceneryRating", { precision: 2, scale: 1 }),
  // 起点坐标 {lat, lng}
  startPoint: json("startPoint"),
  // 终点坐标 {lat, lng}
  endPoint: json("endPoint"),
  // 途经点数组 [{lat, lng, name}]
  waypoints: json("waypoints"),
  // 路线坐标数组(用于绘制路线) [{lat, lng}]
  pathCoordinates: json("pathCoordinates"),
  // 地区: beijing, shanghai等
  region: varchar("region", { length: 100 }),
  // 是否热门路线
  isPopular: boolean("isPopular").default(false),
  // 标签数组
  tags: json("tags"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Route = typeof routes.$inferSelect;
export type InsertRoute = typeof routes.$inferInsert;

/**
 * 骑行记录表
 */
export const rideRecords = mysqlTable("ride_records", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  // 关联的路线ID(可选,自由骑行时为null)
  routeId: int("routeId"),
  // 骑行类型: route(路线导航), free(自由骑行)
  rideMode: varchar("rideMode", { length: 50 }),
  // 开始时间
  startTime: timestamp("startTime").defaultNow().notNull(),
  // 结束时间
  endTime: timestamp("endTime"),
  // 总距离(公里)
  totalDistance: decimal("totalDistance", { precision: 10, scale: 2 }),
  // 总用时(秒)
  totalTime: int("totalTime"),
  // 平均速度(km/h)
  avgSpeed: decimal("avgSpeed", { precision: 5, scale: 2 }),
  // 最大速度(km/h)
  maxSpeed: decimal("maxSpeed", { precision: 5, scale: 2 }),
  // 爬升高度(米)
  elevationGain: int("elevationGain"),
  // 消耗卡路里(千卡)
  calories: int("calories"),
  // 轨迹坐标数组 [{lat, lng, timestamp, speed}]
  trackData: json("trackData"),
  // 骑行状态: ongoing, completed, paused
  status: varchar("status", { length: 50 }).default("ongoing"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type RideRecord = typeof rideRecords.$inferSelect;
export type InsertRideRecord = typeof rideRecords.$inferInsert;

/**
 * 挑战表
 */
export const challenges = mysqlTable("challenges", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  // 关联的路线ID
  routeId: int("routeId").notNull(),
  // 挑战类型: time(限时完成), count(完成次数)
  challengeType: varchar("challengeType", { length: 50 }),
  // 目标值: 限时(分钟)或次数
  targetValue: int("targetValue"),
  // 奖励徽章名称
  badgeName: varchar("badgeName", { length: 255 }),
  // 徽章图标URL
  badgeIcon: varchar("badgeIcon", { length: 500 }),
  // 开始时间
  startDate: timestamp("startDate"),
  // 结束时间
  endDate: timestamp("endDate"),
  // 是否激活
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Challenge = typeof challenges.$inferSelect;
export type InsertChallenge = typeof challenges.$inferInsert;

/**
 * 用户挑战记录表
 */
export const userChallenges = mysqlTable("user_challenges", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  challengeId: int("challengeId").notNull(),
  // 当前进度
  progress: int("progress").default(0),
  // 是否完成
  isCompleted: boolean("isCompleted").default(false),
  // 完成时间
  completedAt: timestamp("completedAt"),
  // 最佳成绩(分钟或次数)
  bestRecord: int("bestRecord"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserChallenge = typeof userChallenges.$inferSelect;
export type InsertUserChallenge = typeof userChallenges.$inferInsert;

/**
 * 组队骑行房间表
 */
export const rideRooms = mysqlTable("ride_rooms", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  // 房主用户ID
  hostId: int("hostId").notNull(),
  // 关联的路线ID
  routeId: int("routeId"),
  // 房间密码(可选)
  password: varchar("password", { length: 50 }),
  // 最大人数
  maxMembers: int("maxMembers").default(10),
  // 房间状态: waiting(等待中), riding(骑行中), ended(已结束)
  status: varchar("status", { length: 50 }).default("waiting"),
  // 开始时间
  startedAt: timestamp("startedAt"),
  // 结束时间
  endedAt: timestamp("endedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type RideRoom = typeof rideRooms.$inferSelect;
export type InsertRideRoom = typeof rideRooms.$inferInsert;

/**
 * 房间成员表
 */
export const roomMembers = mysqlTable("room_members", {
  id: int("id").autoincrement().primaryKey(),
  roomId: int("roomId").notNull(),
  userId: int("userId").notNull(),
  // 当前位置 {lat, lng, updatedAt}
  currentLocation: json("currentLocation"),
  // 加入时间
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
  // 是否在线
  isOnline: boolean("isOnline").default(true),
});

export type RoomMember = typeof roomMembers.$inferSelect;
export type InsertRoomMember = typeof roomMembers.$inferInsert;
