import { prisma } from "../config/dbconfig.js";
import { type Request, type Response } from "express";
import { z } from "zod";
import { HttpCodes } from "../utility/statusCodes.js";
import { hashPassword } from "../utility/hashPassword.js";

export const registerSchema = z.object({
  name: z.string().min(3),
  email: z.email(),
  password: z.string().min(8),
});

export const signup = async (req: Request, res: Response): Promise<void> => {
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
      const user = await prisma.user.create({
        data: {
          name,
          email,
          passwordHash: hashedPassword
        },
      });
      res.status(HttpCodes.CREATED).json({
        message: "User created successfully",
        user : user.id
      });
      return;
    } catch (err) {
      console.error("Signup error:", err);
      throw {message: "Internal server error", status: HttpCodes.INTERNAL_SERVER_ERROR}
    }
};
