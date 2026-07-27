import { NextFunction, Request, Response } from "express";
import { verifyToken } from "../utils/jwt";
import { RUser } from "../types";
import userService from "../modules/users/user.service";
import { sendResponse } from "../utils/sendResponse";
import httpStatus from "http-status";
import { Role } from "../../generated/prisma/enums";
import { catchAsync } from "../utils/catchAsync";
import { JwtPayload } from "jsonwebtoken";

export const authorizeRole = (...roles: Role[]) => {
    return catchAsync(
        async (req: Request, res: Response, next: NextFunction) => {
            const accessToken = req.cookies.accessToken
                ? req.cookies.accessToken
                : req.headers.authorization?.startsWith("Bearer ")
                  ? req.headers.authorization?.split(" ")[1]
                  : req.headers.authorization;

            const { data: payload } = verifyToken(
                accessToken,
                "access",
            ) as JwtPayload;

            if (!payload) {
                return sendResponse(res, {
                    message: "Your token is Invalid",
                    status: httpStatus.UNAUTHORIZED,
                });
            }

            const user = await userService.getMyProfileFromDB(payload.id);

            if (!user) {
                throw new Error("User not Found. Please login again");
            }

            const { id, name, email, role } = user;

            req.user = { id, name, email, role };

            if (!req.user) {
                return sendResponse(res, {
                    message: "unauthorized access",
                    status: httpStatus.UNAUTHORIZED,
                });
            }

            if (roles.length && !roles.includes(req.user.role)) {
                return sendResponse(res, {
                    message: "You have no permissions to access",
                    status: httpStatus.FORBIDDEN,
                });
            }

            next();
        },
    );
};
