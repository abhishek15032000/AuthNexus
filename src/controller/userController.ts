import { prisma } from "../config/dbconfig.js";
import { type Request, type Response } from "express";
import { z } from "zod";
import { HttpCodes } from "../utility/statusCodes.js";
import { hashPassword } from "../utility/hashPassword.js";
import { generateJWT, generateRefreshToken } from "../utility/jwtToken.js";
import { deviceId } from "../utility/generateSessionId.js";
import type { AppDependencies } from "../types/dependencies.js";

export const registerSchema = z.object({
  name: z.string().min(3),
  email: z.email(),
  password: z.string().min(8),
});

export const signup = async (req: Request, res: Response, deps: AppDependencies): Promise<void> => {
    try {
      // first validate the req body
      const { name, email, password } = req.body as { name: string, email: string, password: string };
      // so i have already validate the req body using zod 
      // now i need to check if the email already exists so that it does not happen.
      const userExits = await prisma.user.findUnique({
        where: {
          email
        }
      });

      if (userExits) {
        throw {message: "Email already exists", status: HttpCodes.BAD_REQUEST};
      }
      // so does not exist
      // so now we create the user
      const hashedPassword = await hashPassword(password);
      const user = await deps.prisma.user.create({
        data: {
          name,
          email,
          passwordHash: hashedPassword
        },
      });
      const deviceToken = deviceId();
      // create session
      const sessionId = await deps.sessionService.createSession(user.id, deviceToken);
      // create user session
      await deps.userServiceSession.createUserSession(user.id, sessionId);
      // create jwt token
      const jwtToken = generateJWT(user.id, sessionId);
      // create refresh token
      const refreshToken = generateRefreshToken(user.id, sessionId);
      // set cookies
      res.cookie("deviceToken", deviceToken, { maxAge: 7 * 24 * 60 * 60 * 1000, httpOnly: true });
      res.cookie("refreshToken", refreshToken, { maxAge: 7 * 24 * 60 * 60 * 1000, httpOnly: true });
      res.status(HttpCodes.CREATED).json({success: true, message: "User created successfully", user: user.id, accessToken: jwtToken});
      return;
    } catch (err) {
      console.error("Signup error:", err);
      throw {message: "Internal server error", status: HttpCodes.INTERNAL_SERVER_ERROR}
    }
};

export const listUsers = async (req: Request, res: Response, deps:AppDependencies): Promise<void> => {
    try {
      const users = await deps.prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
        },
      });
      res.status(HttpCodes.OK).json({success: true, users});
      return;
    } catch (error) {
        console.error("List users error:", error);
        throw {message: "Internal server error", status: HttpCodes.INTERNAL_SERVER_ERROR}
    }
}