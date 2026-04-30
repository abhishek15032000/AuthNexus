import { type Request, type Response, type NextFunction } from "express";
import { type PrismaClient } from "@prisma/client";
export interface ISessionService {
    createSession(userId: string, deviceId: string, providedSessionId?: string): Promise<string>;
}
// export interface IUserServiceSession {
//     createUserSession(userId: string, sessionId: string): Promise<void>;
// }
export interface IAuthenticationService {
    authenticate(req: Request, res: Response, next: NextFunction): Promise<void>;
    authenticateForLogout(req: Request, res: Response, next: NextFunction): Promise<void>;
}
export interface IDeviceServiceSession {
    createDeviceSession(deviceId: string, sessionId: string): Promise<void>;
}
export interface IActiveDeviceServiceSession{
    activeDevices(userId: string, deviceId: string): Promise<void>
}
export interface ICheckDeviceService {
    checkValidDeviceSession(deviceId: string, userId: string, deps: AppDependencies): Promise<{sessionId: string}>;
}
export interface ILogoutService {
    logout(deviceId: string, userId: string, accessToken: string, deps: AppDependencies): Promise<void>;
}

export interface AppDependencies {
    sessionService: ISessionService;
    authenticationService: IAuthenticationService;
    deviceService: IDeviceServiceSession;
    activeDeviceService:IActiveDeviceServiceSession;
    checkDeviceService:ICheckDeviceService;
    logoutService: ILogoutService;
    prisma: PrismaClient;
}