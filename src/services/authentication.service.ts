import { type NextFunction, type Request, type Response } from "express";
import { HttpCodes } from "../utility/statusCodes.js";
import { verifyJWT } from "../utility/jwtToken.js";
import { Redis } from "ioredis"
import type { IAuthenticationService } from "../types/dependencies.js";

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

                next();
            } catch (error) {
                next(error);
            }
        }
    }
}