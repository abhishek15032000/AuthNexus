import type { Redis } from "ioredis";
import type { AppDependencies, ILogoutService } from "../types/dependencies.js";
import { HttpCodes } from "../utility/statusCodes.js";

export const logoutServiceSession = (redis: Redis): ILogoutService => {
  return {
    async logout(deviceId: string, userId: string, accessToken: string, deps: AppDependencies): Promise<void> {
        try {
          // 1. Blacklist the JWT token
          // This ensures the JWT cannot be used even if it hasn't expired yet
          await redis.set(`blacklist:${accessToken}`, userId, "EX", 60 * 60 * 24 * 7);

          // 2. Find the session mapped to this device
          const deviceSessionKey = `device:${deviceId}:session_id`;
          const sessionId = await redis.get(deviceSessionKey) as string;
          
          if (sessionId) {
            // 3. Remove the session hash
            await redis.del(`session:${sessionId}`);
          }

          // 5. Remove the device from the active devices sorted set
          await redis.zrem(`user:${userId}:activedevices`, deviceId);
          
          // 6. Remove the device to session mapping
          await redis.del(deviceSessionKey);

          return;
        } catch (error) {
            console.error("Logout error:", error);
            throw {message: "Internal server error", status: HttpCodes.INTERNAL_SERVER_ERROR}
        }
    }
  }    
}