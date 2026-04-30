import {type Redis} from "ioredis"
import type { IDeviceServiceSession } from "../types/dependencies.js";

export const createDeviceSessionService = (redis: Redis) :IDeviceServiceSession => {
   return {
    async createDeviceSession(deviceId: string, sessionId: string) : Promise<void>{
        const key = `device:${deviceId}:session_id`;
        await redis.set(key, sessionId);
    }
   }
}