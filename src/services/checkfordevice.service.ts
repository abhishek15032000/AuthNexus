import { Redis } from "ioredis";
import { type AppDependencies } from "../types/dependencies.js";
import { generateSessionId } from "../utility/generateSessionId.js";

const DEVICE_SESSION_LUA = `
local userId = KEYS[1]
local deviceId = ARGV[1]
local newSessionId = ARGV[2]
local now = tonumber(ARGV[3])
local ttl = tonumber(ARGV[4])

local activeDevicesKey = "user:" .. userId .. ":activedevices"
local deviceSessionKey = "device:" .. deviceId .. ":session_id"
local newSessionKey = "session:" .. newSessionId

local expiryTime = now + ttl

-- 1. Cleanup: Remove expired devices based on timestamp
redis.call("ZREMRANGEBYSCORE", activeDevicesKey, "-inf", now)

-- 2. Check if this device already has an active session
local existingScore = redis.call("ZSCORE", activeDevicesKey, deviceId)

if existingScore then
    local sessionId = redis.call("GET", deviceSessionKey)
    -- Verify the actual session object still exists
    if sessionId and redis.call("EXISTS", "session:" .. sessionId) == 1 then
        -- Refresh everything
        redis.call("ZADD", activeDevicesKey, expiryTime, deviceId)
        redis.call("PEXPIRE", "session:" .. sessionId, ttl)
        redis.call("PEXPIRE", deviceSessionKey, ttl)
        return { "EXISTING", sessionId }
    else
        -- Clean up broken/expired mapping
        redis.call("ZREM", activeDevicesKey, deviceId)
        redis.call("DEL", deviceSessionKey)
    end
end

-- 3. Enforce limit: Max 2 devices
local evictedDevice = nil
local evictedSession = nil

while redis.call("ZCARD", activeDevicesKey) >= 2 do
    local oldest = redis.call("ZPOPMIN", activeDevicesKey)
    if oldest and oldest[1] then
        evictedDevice = oldest[1]
        evictedSession = redis.call("GET", "device:" .. evictedDevice .. ":session_id")

        if evictedSession then
            redis.call("DEL", "session:" .. evictedSession)
            redis.call("DEL", "device:" .. evictedDevice .. ":session_id")
        end
    end
end

-- 4. Create the new session slot atomically
redis.call("HSET", newSessionKey, "status", "RESERVED")
redis.call("PEXPIRE", newSessionKey, ttl)

redis.call("SET", deviceSessionKey, newSessionId)
redis.call("PEXPIRE", deviceSessionKey, ttl)

redis.call("ZADD", activeDevicesKey, expiryTime, deviceId)

return { "NEW", newSessionId, evictedDevice, evictedSession }
`;

export const checkForDevice = (redis: Redis) => {
  return {
    async checkValidDeviceSession(deviceId: string, userId: string, deps: AppDependencies) {
      try {
        const newSessionId = generateSessionId();
        const now = Date.now();
        const ttl = 5 * 60 * 1000; // 5 minutes

        const result = await redis.eval(
          DEVICE_SESSION_LUA,
          1,
          userId,
          deviceId,
          newSessionId,
          now,
          ttl
        ) as [string, string, string | null, string | null];

        const [status, sessionId, evictedDevice, evictedSession] = result;

        if (status === "NEW") {
          // Lua has reserved the slot; now we populate the session data
          // and perform any DB-level cleanup for evicted sessions.
          await deps.sessionService.createSession(userId, deviceId, sessionId);
          
          if (evictedSession) {
              // Optional: If you track sessions in a permanent DB, clean them here
              // await deps.db.sessions.delete({ where: { id: evictedSession } });
          }
        }

        return {sessionId};
      } catch (error) {
        console.error("Device session error:", error);
        throw error;
      }
    }
  };
};