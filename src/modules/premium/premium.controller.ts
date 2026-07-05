import { catchAsync } from "../../utils/catchAsync";
import httpStatus from "http-status";
import { NextFunction, type Request, type Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import premiumService from "./premium.service";

export const getPremiumPost = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const query = req.query;
        const result = await premiumService.getPremiumPost(query);
        sendResponse(res, {
            status: httpStatus.OK,
            message: "Premium Post Retrived Successfully",
            data: result.data,
            meta: result.meta,
        });
    },
);
