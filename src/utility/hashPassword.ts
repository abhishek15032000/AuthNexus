import bcrypt from "bcrypt";
import { HttpCodes } from "./statusCodes.js";

const hashPassword = async (password: string) : Promise<string> => {
    try{
        const hashedPassword = await bcrypt.hash(password, parseInt(process.env["SALT_ROUNDS"] as string));
        return hashedPassword;
    }catch(error){
        console.error("Error hashing password:", error);
        throw {message: "Internal server error", status: HttpCodes.INTERNAL_SERVER_ERROR}
    }
}

const comparePassword = async (password: string, hash: string) : Promise<boolean> => {
    try{
        const comparedPassword = await bcrypt.compare(password, hash);
        return comparedPassword;
    }catch(error){
        console.error("Error comparing password:", error);
        throw {message: "Internal server error", status: HttpCodes.INTERNAL_SERVER_ERROR}
    }
}

export {hashPassword, comparePassword}