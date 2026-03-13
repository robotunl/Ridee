import { eq, desc, asc, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  users, InsertUser,
  routes, InsertRoute,
  userPreferences, InsertUserPreference,
  rideRecords, InsertRideRecord,
  challenges, InsertChallenge,
  userChallenges, InsertUserChallenge,
  rideRooms, InsertRideRoom,
  roomMembers, InsertRoomMember,
} from "../drizzle/schema";

let _db: ReturnType<typeof drizzle> | null = null;

/**
 * 获取数据库连接 (懒加载)
 */
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============================================================================
// 用户操作
// ============================================================================

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result[0];
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result[0];
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(users).orderBy(desc(users.createdAt));
}

export async function createUser(user: Omit<InsertUser, "id">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(users).values(user);
  return result;
}

export async function updateUser(id: number, data: Partial<InsertUser>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(users).set(data).where(eq(users.id, id));
}

export async function deleteUser(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.delete(users).where(eq(users.id, id));
}

// ============================================================================
// 用户偏好设置操作
// ============================================================================

export async function getUserPreference(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1);
  return result[0];
}

export async function createOrUpdateUserPreference(data: Omit<InsertUserPreference, "id">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getUserPreference(data.userId);
  if (existing) {
    await db.update(userPreferences).set(data).where(eq(userPreferences.userId, data.userId));
    return { ...existing, ...data };
  } else {
    const result = await db.insert(userPreferences).values(data);
    return { id: Number(result[0].insertId), ...data };
  }
}

// ============================================================================
// 路线操作
// ============================================================================

export async function getAllRoutes() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(routes).orderBy(desc(routes.isPopular), desc(routes.sceneryRating));
}

export async function getRouteById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(routes).where(eq(routes.id, id)).limit(1);
  return result[0];
}

export async function getRoutesByRegion(region: string) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(routes).where(eq(routes.region, region)).orderBy(desc(routes.isPopular));
}

export async function getNearbyRoutes(lat: number, lng: number, radiusKm: number = 10) {
  const db = await getDb();
  if (!db) return [];

  // 简化的距离计算，实际应用中可能需要更复杂的地理查询
  const allRoutes = await db.select().from(routes);

  return allRoutes.filter(route => {
    if (!route.startPoint || typeof route.startPoint !== 'object') return false;
    const start = route.startPoint as { lat: number; lng: number };
    const distance = calculateDistance(lat, lng, start.lat, start.lng);
    return distance <= radiusKm;
  }).sort((a, b) => {
    const distA = calculateDistance(lat, lng, (a.startPoint as { lat: number; lng: number }).lat, (a.startPoint as { lat: number; lng: number }).lng);
    const distB = calculateDistance(lat, lng, (b.startPoint as { lat: number; lng: number }).lat, (b.startPoint as { lat: number; lng: number }).lng);
    return distA - distB;
  });
}

export async function createRoute(route: Omit<InsertRoute, "id">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(routes).values(route);
  return result;
}

// 计算两点之间的距离(公里)
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // 地球半径(公里)
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// ============================================================================
// 骑行记录操作
// ============================================================================

export async function getRideRecordsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(rideRecords).where(eq(rideRecords.userId, userId)).orderBy(desc(rideRecords.startTime));
}

export async function getRideRecordById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(rideRecords).where(eq(rideRecords.id, id)).limit(1);
  return result[0];
}

export async function getOngoingRide(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(rideRecords)
    .where(and(eq(rideRecords.userId, userId), eq(rideRecords.status, "ongoing")))
    .limit(1);
  return result[0];
}

export async function createRideRecord(record: Omit<InsertRideRecord, "id">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(rideRecords).values(record);
  return { id: Number(result[0].insertId), ...record };
}

export async function updateRideRecord(id: number, data: Partial<InsertRideRecord>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(rideRecords).set(data).where(eq(rideRecords.id, id));
  return getRideRecordById(id);
}

// ============================================================================
// 挑战操作
// ============================================================================

export async function getAllChallenges() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(challenges).where(eq(challenges.isActive, true)).orderBy(desc(challenges.createdAt));
}

export async function getChallengeById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(challenges).where(eq(challenges.id, id)).limit(1);
  return result[0];
}

export async function getUserChallenges(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(userChallenges).where(eq(userChallenges.userId, userId));
}

export async function createChallenge(challenge: Omit<InsertChallenge, "id">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(challenges).values(challenge);
  return result;
}

// ============================================================================
// 组队骑行操作
// ============================================================================

export async function getAllRideRooms() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(rideRooms).where(eq(rideRooms.status, "waiting")).orderBy(desc(rideRooms.createdAt));
}

export async function getRideRoomById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(rideRooms).where(eq(rideRooms.id, id)).limit(1);
  return result[0];
}

export async function createRideRoom(room: Omit<InsertRideRoom, "id">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(rideRooms).values(room);
  return { id: Number(result[0].insertId), ...room };
}

export async function updateRideRoom(id: number, data: Partial<InsertRideRoom>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(rideRooms).set(data).where(eq(rideRooms.id, id));
}

export async function getRoomMembers(roomId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(roomMembers).where(eq(roomMembers.roomId, roomId));
}

export async function addRoomMember(member: Omit<InsertRoomMember, "id">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(roomMembers).values(member);
  return result;
}

export async function updateRoomMemberLocation(roomId: number, userId: number, location: { lat: number; lng: number }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(roomMembers)
    .set({ currentLocation: { ...location, updatedAt: new Date().toISOString() } })
    .where(and(eq(roomMembers.roomId, roomId), eq(roomMembers.userId, userId)));
}
