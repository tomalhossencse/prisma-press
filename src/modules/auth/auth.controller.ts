import { NextFunction, type Request, type Response } from "express";
import httpStatus from "http-status";
import { sendResponse } from "../../utils/sendResponse";
import { signToken } from "../../utils/jwt";
import { RUser } from "../../types";
import authService from "./auth.service";
import { catchAsync } from "../../utils/catchAsync";

export const loginUser = catchAsync(async (req: Request, res: Response) => {
    const result = await authService.loginUser(req.body);

    const { accessToken, refreshToken } = result;

    res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: false,
        sameSite: "none",
        maxAge: 1000 * 60 * 60,
    });

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: false,
        sameSite: "none",
        maxAge: 1000 * 60 * 60 * 24 * 1,
    });

    sendResponse(res, {
        message: "User login successfully",
        data: result,
        status: httpStatus.OK,
    });
});

export const refresh = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        // 1. get refresh token
        const refreshToken = req.cookies?.refreshToken;

        const { accessToken } = await authService.refreshToken(refreshToken);

        res.cookie("accessToken", accessToken, {
            httpOnly: true,
            secure: false,
            sameSite: "none",
            maxAge: 1000 * 60 * 60,
        });

        return sendResponse(res, {
            message: "Token refreshed successfully",
            status: httpStatus.OK,
            data: { accessToken },
        });
    },
);

// export const refresh = async (req: Request, res: Response) => {
//     try {
//         // 1. get refresh token
//         const refreshToken = req.cookies?.refreshToken;
//         if (!refreshToken) {
//             return sendResponse(res, {
//                 message: "Refresh token not found",
//                 status: httpStatus.UNAUTHORIZED,
//             });
//         }

//         // 2. verify token
//         const payload = verifyToken(refreshToken, "refresh") as RUser;

//         if (!payload) {
//             return sendResponse(res, {
//                 message: "Invalid refresh token",
//                 status: httpStatus.UNAUTHORIZED,
//             });
//         }

//         // 3. check the user information to check exists or not
//         const user = await prisma.user.findUnique({
//             where: { email: payload.email },
//         });

//         if (!user) {
//             return sendResponse(res, {
//                 message: "User not found",
//                 status: httpStatus.UNAUTHORIZED,
//             });
//         }

//         // 4. make another access token base user
//         const { accessToken } = signToken(user);
//         return sendResponse(res, {
//             message: "Token refreshed successfully",
//             status: httpStatus.OK,
//             data: {
//                 accessToken,
//             },
//         });
//     } catch (error) {}
// };
