import { catchAsync } from "../../utils/catchAsync";
import { NextFunction, type Request, type Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import httpStatus from "http-status";
import subscriptionService from "./subscription.service";

export const createCheckoutSession = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const { id } = req.user;
        const result = await subscriptionService.createCheckoutSession(id);

        sendResponse(res, {
            status: httpStatus.OK,
            message: "Checkout Complete successfully",
            data: result,
        });
    },
);

export const handleWebhook = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const event = req.body;
        const signature = req.headers["stripe-signature"]!;

        await subscriptionService.handleWebhook(event, signature as string);

        sendResponse(res, {
            status: httpStatus.OK,
            message: "Webhook triggered successfully",
        });
    },
);

export const getSubscriptionStatus = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const userId = req.user?.id;

        const result = await subscriptionService.getSubscriptionStatus(userId);

        sendResponse(res, {
            status: httpStatus.OK,
            message: "Subscription Status Retrived Successfully",
            data: result,
        });
    },
);
