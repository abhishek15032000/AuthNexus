import type { NextFunction, Request, Response } from "express";
import { HttpCodes } from "../utility/statusCodes.js";

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction): void => {
    const {status, message} = err as {status: number, message: string};

    res.status(status || HttpCodes.INTERNAL_SERVER_ERROR).json({
        message: message || "Internal Server Error"
    });
    return;
};  