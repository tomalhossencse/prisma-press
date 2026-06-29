import { catchAsync } from "../../utils/catchAsync";
import { NextFunction, type Request, type Response } from "express";
import commentService from "./comment.service";
import { sendResponse } from "../../utils/sendResponse";
import httpStatus from "http-status";

const createComment = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const payload = req.body;
        const authorId = req.user.id;
        const result = await commentService.createCommentIntoDB(
            payload,
            authorId,
        );

        sendResponse(res, {
            message: "Comment created successfully",
            status: httpStatus.CREATED,
            data: result,
        });
    },
);

const getAuthorComments = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const { authorId } = req.params;

        if (!authorId) {
            throw new Error("Author id is required in params");
        }

        const result = await commentService.getAuthorCommentsFromDB(
            authorId as string,
        );

        sendResponse(res, {
            status: httpStatus.OK,
            message: "Comments Retrived successfully",
            data: result,
        });
    },
);

const getSingleComment = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const { commentId } = req.params;
        if (!commentId) {
            throw new Error("CommentId Required in Params");
        }
        const result = await commentService.getSingleCommentFromDB(
            commentId as string,
        );
        sendResponse(res, {
            status: httpStatus.OK,
            message: "Comment Retrived successfully",
            data: result,
        });
    },
);

const updateComment = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const { commentId } = req.params;
        if (!commentId) {
            throw new Error("CommentId Required in Params");
        }
        const payload = req.body;
        const authorId = req.user.id;
        const isAdmin = req.user.role === "ADMIN";
        const result = await commentService.updateCommentIntoDB(
            commentId as string,
            payload,
            authorId,
            isAdmin,
        );

        sendResponse(res, {
            status: httpStatus.OK,
            message: "Comment updated successfully",
            data: result,
        });
    },
);

const deleteComment = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const { commentId } = req.params;

        if (!commentId) {
            throw new Error("CommentId Required in Params");
        }

        const authorId = req.user.id;
        const isAdmin = req.user.role === "ADMIN";
        await commentService.deleteCommentIntoDB(
            commentId as string,
            authorId,
            isAdmin,
        );

        sendResponse(res, {
            status: httpStatus.OK,
            message: "Comment deleted successfully",
        });
    },
);

const moderateComment = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const { commentId } = req.params;

        if (!commentId) {
            throw new Error("CommentId Required in Params");
        }

        const { status } = req.body;
        console.log(status);
        const result = await commentService.moderateCommentIntoDB(
            commentId as string,
            status,
        );

        sendResponse(res, {
            status: httpStatus.OK,
            message: "Comment moderate successfully",
            data: result,
        });
    },
);

const commentController = {
    getAuthorComments,
    getSingleComment,
    createComment,
    updateComment,
    deleteComment,
    moderateComment,
};
export default commentController;
