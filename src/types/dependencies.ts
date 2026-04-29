import { type Request, type Response, type NextFunction } from "express";
import { type PrismaClient } from "@prisma/client";
export interface ISessionService {
    createSession(userId: string, deviceId: string): Promise<string>;
}
export interface IUserServiceSession {
    createUserSession(userId: string, sessionId: string): Promise<void>;
}
export interface IAuthenticationService {
    authenticate(req: Request, res: Response, next: NextFunction): Promise<void>;
}
export interface AppDependencies {
    sessionService: ISessionService;
    userServiceSession: IUserServiceSession;
    authenticationService: IAuthenticationService;
    prisma: PrismaClient;
}