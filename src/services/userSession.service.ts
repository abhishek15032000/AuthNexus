// import type { Redis } from "ioredis"
// import type { IUserServiceSession } from "../types/dependencies.js"

// export const userServiceSession = (redis: Redis) : IUserServiceSession => {
//     return {
//         async createUserSession(userId: string, sessionId: string) : Promise<void>{
//            await redis.zadd(`user:${userId}:sessions`, Date.now(), sessionId)
//         }
//     }
// }
