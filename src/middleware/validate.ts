import { type Request, type Response, type NextFunction } from "express";
import { HttpCodes } from "../utility/statusCodes.js";

export const validate = (schema: any) => async (req : Request, res : Response, next : NextFunction) => {
  try{
    const result = await schema.safeParseAsync(req.body);
    if (!result.success) {
      throw {message: formatZodError(result.error), status: HttpCodes.BAD_REQUEST};
    }
    req.body = result.data;
    next();
  }catch(error){
    next(error);
  }
  };


const formatZodError = (error: any) => {
  const formatted: Record<string, string> = {};

  error.issues.forEach((issue: any) => {
    const field = issue.path.join(".");
    formatted[field] = issue.message;
  });

  return formatted;
};