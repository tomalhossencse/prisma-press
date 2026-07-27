import { NextFunction, type Request, type Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import postService from "./post.service";
import { sendResponse } from "../../utils/sendResponse";
import httpStatus from "http-status";

const createPost = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const result = await postService.createPostIntoDB(
            req.body,
            req.user.id,
        );

        sendResponse(res, {
            status: httpStatus.CREATED,
            message: "Post created successfully",
            data: result,
        });
    },
);

const getPosts = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const query = req.query;
        const result = await postService.getPostFromDB(query);

        sendResponse(res, {
            status: httpStatus.CREATED,
            message: "Post Retrived successfully",
            data: result.data,
            meta: result.meta,
        });
    },
);

const getMyPosts = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const authorId = req.user.id;
        const result = await postService.getMyPostFromDB(authorId);
        sendResponse(res, {
            status: httpStatus.OK,
            message: "My posts Retrived successfully",
            data: result,
        });
    },
);

const getSinglePost = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const postId = req.params.postId;
        if (!postId) {
            throw new Error("Post Id is Required");
        }
        const result = await postService.getSiglePostFromDB(postId as string);
        sendResponse(res, {
            status: httpStatus.OK,
            message: "Post Retrived successfully",
            data: result,
        });
    },
);

const updatePost = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const authorId = req.user.id;

        const isAdmin = req.user.role === "ADMIN";

        const postId = req.params.postId;

        if (!postId) {
            throw new Error("Post is Required");
        }

        const payload = req.body;

        const result = await postService.updatePostIntoDB(
            postId as string,
            payload,
            authorId,
            isAdmin,
        );

        sendResponse(res, {
            status: httpStatus.OK,
            message: "Post updated successfully",
            data: result,
        });
    },
);

const deletePost = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const authorId = req.user.id;

        const isAdmin = req.user.role === "ADMIN";

        const postId = req.params.postId;

        if (!postId) {
            throw new Error("Post is Required");
        }

        await postService.deletePostFromDB(postId as string, authorId, isAdmin);

        sendResponse(res, {
            status: httpStatus.OK,
            message: "Post deleted successfully",
        });
    },
);

const getPostStats = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {
        const result = await postService.getPostStatsFromDB();
        sendResponse(res, {
            status: httpStatus.OK,
            message: "Post stats deleted successfully",
            data: result,
        });
    },
);
const postController = {
    createPost,
    getPosts,
    getPostStats,
    getMyPosts,
    getSinglePost,
    updatePost,
    deletePost,
};

export default postController;
