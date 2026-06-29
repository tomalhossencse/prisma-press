import { NextFunction, type Request, type Response } from "express";
import httpStatus from "http-status";
import { sendResponse } from "../../utils/sendResponse";
import { catchAsync } from "../../utils/catchAsync";
import userService from "./user.service";

// export const register = async (req: Request, res: Response) => {
//     try {
//         const user = await authService.createUser(req.body);

//         sendResponse(
//             res,
//             {
//                 message: "User Registerd successfully",
//                 data: user,
//             },
//             httpStatus.CREATED,
//         );

//         // res.status(httpStatus.CREATED).json({
//         //     success: true,
//         //     statusCode: httpStatus.CREATED,
//         //     message: "User Registerd successfully",
//         //     data: user,
//         // });
//     } catch (error) {
//         console.log(error);
//         sendResponse(
//             res,
//             {
//                 message: "Failed to register user",
//                 error: (error as Error).message,
//             },
//             httpStatus.INTERNAL_SERVER_ERROR,
//         );
//         // res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
//         //     success: false,
//         //     statusCode: httpStatus.INTERNAL_SERVER_ERROR,
//         //     message: "Failed to register user",
//         //     error: (error as Error).message,
//         // });
//     }
// };

export const register = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const user = await userService.createUserIntoDB(req.body);

        sendResponse(res, {
            message: "User Registerd successfully",
            data: user,
            status: httpStatus.CREATED,
        });
    },
);

export const getMyProfile = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        console.log("user", req.user);
        const profile = await userService.getMyProfileFromDB(req.user.id);

        sendResponse(res, {
            status: httpStatus.OK,
            message: "User profile fetched successfully",
            data: profile,
        });
    },
);

export const updateMyProfile = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const updatedProfile = await userService.updateMyProfileInDB(
            req.user.id,
            req.body,
        );

        sendResponse(res, {
            message: "User profile updated successfully",
            status: httpStatus.OK,
            data: { updatedProfile },
        });
    },
);
