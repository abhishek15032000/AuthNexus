import { type NextFunction, type Request, type Response } from "express";
import { HttpCodes } from "../utility/statusCodes.js";
import { verifyJWT } from "../utility/jwtToken.js";
import { Redis } from "ioredis"
import type { IAuthenticationService } from "../types/dependencies.js";
import type { AppDependencies } from "../types/dependencies.js";

export const authenticationService = (redis: Redis) :IAuthenticationService => {
    return {
        async authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
            try {
                const authHeader = req.headers.authorization;
                if (!authHeader) {
                    throw { message: "Unauthorized: Missing Authorization header", status: HttpCodes.UNAUTHORIZED };
                }

                const accessToken = authHeader.split(" ")[1];
                if (!accessToken) {
                    throw { message: "Unauthorized: Missing access token", status: HttpCodes.UNAUTHORIZED };
                }
                const blacklistedToken = await redis.get(`blacklist:${accessToken}`);
                if (blacklistedToken) {
                    throw { message: "Unauthorized: Token is blacklisted", status: HttpCodes.UNAUTHORIZED };
                }
                let decodedToken;
                try {
                    decodedToken = verifyJWT(accessToken);
                } catch (error: any) {
                    throw { message: error.message || "Invalid access token", status: HttpCodes.UNAUTHORIZED };
                }

                if (!decodedToken) {
                    throw { message: "Unauthorized: Invalid access token", status: HttpCodes.UNAUTHORIZED };
                }

                const sessionData = await redis.hgetall(`session:${decodedToken.sessionId}`);
                
                if (!sessionData || Object.keys(sessionData).length === 0) {
                    throw { message: "Unauthorized: Session expired or invalid", status: HttpCodes.UNAUTHORIZED };
                }

                if (sessionData.userId !== decodedToken.user) {
                    throw { message: "Unauthorized: User mismatch in session", status: HttpCodes.UNAUTHORIZED };
                }
                req.body.accessToken = accessToken;
                req.body.sessionId = decodedToken.sessionId;
                req.body.userId = decodedToken.user;

                next();
            } catch (error) {
                next(error);
            }
        },
        async authenticateForLogout(req: Request, res: Response, next: NextFunction): Promise<void> {
            try {
                const authHeader = req.headers.authorization;
                if (!authHeader) {
                    throw { message: "Unauthorized: Missing Authorization header", status: HttpCodes.UNAUTHORIZED };
                }

                const accessToken = authHeader.split(" ")[1];
                if (!accessToken) {
                    throw { message: "Unauthorized: Missing access token", status: HttpCodes.UNAUTHORIZED };
                }

                // Note: We skip the blacklist check here because if they are already blacklisted, 
                // they are effectively logged out, but we still want to clear their cookies and session.
                
                let decodedToken;
                try {
                    // Ignore expiration so we can still extract the userId and sessionId to clear them from Redis
                    decodedToken = verifyJWT(accessToken, true); 
                } catch (error: any) {
                    throw { message: error.message || "Invalid access token", status: HttpCodes.UNAUTHORIZED };
                }

                if (!decodedToken) {
                    throw { message: "Unauthorized: Invalid access token", status: HttpCodes.UNAUTHORIZED };
                }

                // We skip checking if the session exists in Redis because it might have naturally expired via TTL.
                // If it has expired, we still want to proceed to clear the client's cookies and blacklist the token.

                req.body.accessToken = accessToken;
                req.body.sessionId = decodedToken.sessionId;
                req.body.userId = decodedToken.user;

                next();
            } catch (error) {
                next(error);
            }
        }
    }
}