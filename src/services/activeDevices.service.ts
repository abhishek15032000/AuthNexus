import {type Redis} from "ioredis";
import type { IActiveDeviceServiceSession } from "../types/dependencies.js";

export const activeDevicesSession = (redis: Redis) : IActiveDeviceServiceSession => {
    return {
        async activeDevices(userId: string, deviceId: string) : Promise<void>{
           await redis.zadd(`user:${userId}:activedevices`, Date.now(), deviceId);
        }
    }
}