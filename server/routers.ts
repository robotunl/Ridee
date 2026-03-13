import { router, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  // 健康检查
  health: publicProcedure.query(() => ({ status: "ok" })),

  // ============================================================================
  // 用户路由
  // ============================================================================
  users: router({
    list: publicProcedure.query(async () => {
      return db.getAllUsers();
    }),

    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getUserById(input.id);
      }),

    getByEmail: publicProcedure
      .input(z.object({ email: z.string().email() }))
      .query(async ({ input }) => {
        return db.getUserByEmail(input.email);
      }),

    create: publicProcedure
      .input(z.object({
        name: z.string().min(1),
        email: z.string().email(),
      }))
      .mutation(async ({ input }) => {
        await db.createUser({ ...input, role: "user" });
        return { success: true };
      }),
  }),

  // ============================================================================
  // 用户偏好设置路由
  // ============================================================================
  preferences: router({
    get: publicProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        return db.getUserPreference(input.userId);
      }),

    save: publicProcedure
      .input(z.object({
        userId: z.number(),
        rideType: z.enum(["leisure", "training", "scenic", "urban"]).optional(),
        routeLength: z.enum(["short", "medium", "long"]).optional(),
        terrainPreference: z.enum(["flat", "hilly", "mixed"]).optional(),
        sceneryPreference: z.enum(["urban", "nature", "cultural"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const result = await db.createOrUpdateUserPreference(input);
        return { success: true, data: result };
      }),
  }),

  // ============================================================================
  // 路线路由
  // ============================================================================
  routes: router({
    list: publicProcedure.query(async () => {
      return db.getAllRoutes();
    }),

    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getRouteById(input.id);
      }),

    getByRegion: publicProcedure
      .input(z.object({ region: z.string() }))
      .query(async ({ input }) => {
        return db.getRoutesByRegion(input.region);
      }),

    getNearby: publicProcedure
      .input(z.object({
        lat: z.number(),
        lng: z.number(),
        radiusKm: z.number().default(10),
      }))
      .query(async ({ input }) => {
        return db.getNearbyRoutes(input.lat, input.lng, input.radiusKm);
      }),

    recommend: publicProcedure
      .input(z.object({
        lat: z.number(),
        lng: z.number(),
        userId: z.number().optional(),
        limit: z.number().default(5),
      }))
      .query(async ({ input }) => {
        // 获取附近的路线
        const nearbyRoutes = await db.getNearbyRoutes(input.lat, input.lng, 15);

        // 如果用户已登录且有偏好设置，根据偏好排序
        if (input.userId) {
          const preference = await db.getUserPreference(input.userId);
          if (preference) {
            // 根据用户偏好对路线进行排序
            const sortedRoutes = nearbyRoutes.sort((a, b) => {
              let scoreA = 0, scoreB = 0;

              // 骑行类型匹配
              if (preference.rideType && a.routeType === preference.rideType) scoreA += 3;
              if (preference.rideType && b.routeType === preference.rideType) scoreB += 3;

              // 路线长度匹配
              if (preference.routeLength) {
                const distA = Number(a.distance);
                const distB = Number(b.distance);
                if (preference.routeLength === "short" && distA < 10) scoreA += 2;
                if (preference.routeLength === "short" && distB < 10) scoreB += 2;
                if (preference.routeLength === "medium" && distA >= 10 && distA <= 30) scoreA += 2;
                if (preference.routeLength === "medium" && distB >= 10 && distB <= 30) scoreB += 2;
                if (preference.routeLength === "long" && distA > 30) scoreA += 2;
                if (preference.routeLength === "long" && distB > 30) scoreB += 2;
              }

              // 路况偏好匹配
              if (preference.terrainPreference) {
                if (preference.terrainPreference === "flat" && Number(a.elevationGain) < 50) scoreA += 2;
                if (preference.terrainPreference === "flat" && Number(b.elevationGain) < 50) scoreB += 2;
                if (preference.terrainPreference === "hilly" && Number(a.elevationGain) > 100) scoreA += 2;
                if (preference.terrainPreference === "hilly" && Number(b.elevationGain) > 100) scoreB += 2;
              }

              return scoreB - scoreA;
            });
            return sortedRoutes.slice(0, input.limit);
          }
        }

        return nearbyRoutes.slice(0, input.limit);
      }),
  }),

  // ============================================================================
  // 骑行记录路由
  // ============================================================================
  rideRecords: router({
    list: publicProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        return db.getRideRecordsByUser(input.userId);
      }),

    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getRideRecordById(input.id);
      }),

    getOngoing: publicProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        return db.getOngoingRide(input.userId);
      }),

    start: publicProcedure
      .input(z.object({
        userId: z.number(),
        routeId: z.number().optional(),
        rideMode: z.enum(["route", "free"]),
      }))
      .mutation(async ({ input }) => {
        // 检查是否有进行中的骑行
        const ongoing = await db.getOngoingRide(input.userId);
        if (ongoing) {
          return { success: false, error: "已有进行中的骑行", data: ongoing };
        }

        const record = await db.createRideRecord({
          userId: input.userId,
          routeId: input.routeId,
          rideMode: input.rideMode,
          status: "ongoing",
          trackData: [],
        });
        return { success: true, data: record };
      }),

    update: publicProcedure
      .input(z.object({
        id: z.number(),
        trackData: z.array(z.object({
          lat: z.number(),
          lng: z.number(),
          timestamp: z.string(),
          speed: z.number().optional(),
        })).optional(),
        totalDistance: z.number().optional(),
        totalTime: z.number().optional(),
        avgSpeed: z.number().optional(),
        maxSpeed: z.number().optional(),
        elevationGain: z.number().optional(),
        calories: z.number().optional(),
        status: z.enum(["ongoing", "paused", "completed"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        const record = await db.updateRideRecord(id, data);
        return { success: true, data: record };
      }),

    end: publicProcedure
      .input(z.object({
        id: z.number(),
        totalDistance: z.number(),
        totalTime: z.number(),
        avgSpeed: z.number(),
        maxSpeed: z.number(),
        elevationGain: z.number().optional(),
        calories: z.number().optional(),
        trackData: z.array(z.object({
          lat: z.number(),
          lng: z.number(),
          timestamp: z.string(),
          speed: z.number().optional(),
        })),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        const record = await db.updateRideRecord(id, {
          ...data,
          status: "completed",
          endTime: new Date(),
        });
        return { success: true, data: record };
      }),
  }),

  // ============================================================================
  // 挑战路由
  // ============================================================================
  challenges: router({
    list: publicProcedure.query(async () => {
      return db.getAllChallenges();
    }),

    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getChallengeById(input.id);
      }),

    getUserChallenges: publicProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        return db.getUserChallenges(input.userId);
      }),
  }),

  // ============================================================================
  // 组队骑行路由
  // ============================================================================
  rideRooms: router({
    list: publicProcedure.query(async () => {
      return db.getAllRideRooms();
    }),

    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getRideRoomById(input.id);
      }),

    create: publicProcedure
      .input(z.object({
        name: z.string().min(1),
        hostId: z.number(),
        routeId: z.number().optional(),
        maxMembers: z.number().default(10),
        password: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const room = await db.createRideRoom(input);
        // 自动将房主加入房间
        await db.addRoomMember({
          roomId: room.id,
          userId: input.hostId,
          isOnline: true,
        });
        return { success: true, data: room };
      }),

    join: publicProcedure
      .input(z.object({
        roomId: z.number(),
        userId: z.number(),
        password: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const room = await db.getRideRoomById(input.roomId);
        if (!room) {
          return { success: false, error: "房间不存在" };
        }
        if (room.status !== "waiting") {
          return { success: false, error: "房间已开始或已结束" };
        }
        if (room.password && room.password !== input.password) {
          return { success: false, error: "password错误" };
        }

        await db.addRoomMember({
          roomId: input.roomId,
          userId: input.userId,
          isOnline: true,
        });
        return { success: true };
      }),

    getMembers: publicProcedure
      .input(z.object({ roomId: z.number() }))
      .query(async ({ input }) => {
        return db.getRoomMembers(input.roomId);
      }),

    updateLocation: publicProcedure
      .input(z.object({
        roomId: z.number(),
        userId: z.number(),
        lat: z.number(),
        lng: z.number(),
      }))
      .mutation(async ({ input }) => {
        const { roomId, userId, lat, lng } = input;
        await db.updateRoomMemberLocation(roomId, userId, { lat, lng });
        return { success: true };
      }),

    start: publicProcedure
      .input(z.object({
        roomId: z.number(),
        hostId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const room = await db.getRideRoomById(input.roomId);
        if (!room || room.hostId !== input.hostId) {
          return { success: false, error: "无权操作" };
        }
        await db.updateRideRoom(input.roomId, {
          status: "riding",
          startedAt: new Date(),
        });
        return { success: true };
      }),

    end: publicProcedure
      .input(z.object({
        roomId: z.number(),
        hostId: z.number(),
      }))
      .mutation(async ({ input }) => {
        const room = await db.getRideRoomById(input.roomId);
        if (!room || room.hostId !== input.hostId) {
          return { success: false, error: "无权操作" };
        }
        await db.updateRideRoom(input.roomId, {
          status: "ended",
          endedAt: new Date(),
        });
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
