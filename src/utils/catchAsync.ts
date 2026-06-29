import {
    NextFunction,
    RequestHandler,
    type Request,
    type Response,
} from "express";
import { sendResponse } from "./sendResponse";
import httpStatus from "http-status";

export const catchAsync = (fn: RequestHandler) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            await fn(req, res, next);
        } catch (error) {
            // console.log(error);
            // sendResponse(res, {
            //     message: (error as Error).message,
            //     status: httpStatus.INTERNAL_SERVER_ERROR,
            // });
            next(error);
        }
    };
};
