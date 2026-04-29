import crypto from 'crypto';

const generateSessionId = () => {
    const sessionId = crypto.randomBytes(32).toString("hex");
    return sessionId;
}

const deviceId = () => {
    const deviceId = crypto.randomBytes(32).toString("hex");
    return deviceId;
}

export {generateSessionId, deviceId}