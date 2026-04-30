import type { Redis } from "ioredis";
import type { ISessionService } from "../types/dependencies.js";
import { generateSessionId } from "../utility/generateSessionId.js";
export const createSessionService = (redis: Redis) :ISessionService => {
   return {
    async createSession(userId: string, deviceId: string, providedSessionId?: string) : Promise<string>{
        try{
            const sessionToken = providedSessionId || generateSessionId();
            const key = `session:${sessionToken}`;
            await redis.multi().hset(key, { userId, deviceId }).expire(key, 5 * 60).exec();
            return sessionToken;
        }catch(error){
            throw error;
        }
    }
   }
}