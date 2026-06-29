import { CommentStatus } from "../../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { ICreateCommentPayload, IUpdateCommentPayload } from "../../types";

class Comments {
    async createCommentIntoDB(
        payload: ICreateCommentPayload,
        authorId: string,
    ) {
        await prisma.post.findUniqueOrThrow({
            where: {
                id: payload.postId,
            },
        });

        const comment = await prisma.comment.create({
            data: {
                ...payload,
                authorId,
            },
        });

        return comment;
    }
    async getAuthorCommentsFromDB(authorId: string) {
        const comments = await prisma.comment.findMany({
            where: {
                authorId,
            },
            orderBy: {
                createdAt: "desc",
            },
            include: {
                post: {
                    select: {
                        id: true,
                        title: true,
                        authorId: true,
                    },
                },
            },
        });

        return comments;
    }

    async getSingleCommentFromDB(commentId: string) {
        const comment = await prisma.comment.findUniqueOrThrow({
            where: {
                id: commentId,
            },
            include: {
                post: {
                    select: {
                        id: true,
                        title: true,
                        authorId: true,
                        views: true,
                    },
                },
            },
        });

        return comment;
    }

    async updateCommentIntoDB(
        commentId: string,
        payload: IUpdateCommentPayload,
        authorId: string,
        isAdmin: boolean,
    ) {
        const comment = await prisma.comment.findUniqueOrThrow({
            where: {
                id: commentId,
            },
        });

        if (!isAdmin && comment.authorId !== authorId) {
            throw new Error("You are not the ower of this comment");
        }

        const updatedComment = await prisma.comment.update({
            where: {
                id: commentId,
            },
            data: payload,
            include: {
                post: {
                    select: {
                        id: true,
                        title: true,
                        authorId: true,
                    },
                },
            },
        });

        return updatedComment;
    }

    async deleteCommentIntoDB(
        commentId: string,
        authorId: string,
        isAdmin: boolean,
    ) {
        const comment = await prisma.comment.findUniqueOrThrow({
            where: {
                id: commentId,
            },
        });

        if (!isAdmin && comment.authorId !== authorId) {
            throw new Error("You are not the ower of this comment");
        }

        await prisma.comment.delete({
            where: {
                id: commentId,
            },
            include: {
                post: {
                    select: {
                        id: true,
                        title: true,
                        authorId: true,
                    },
                },
            },
        });
    }

    async moderateCommentIntoDB(commentId: string, status: CommentStatus) {
        const commentData = await prisma.comment.findUniqueOrThrow({
            where: {
                id: commentId,
            },
        });
        if (commentData.status === status) {
            throw new Error(
                `Your provided status (${status}) is already up to date.`,
            );
        }
        const comment = await prisma.comment.update({
            where: {
                id: commentId,
            },
            data: {
                status,
            },
            include: {
                post: {
                    select: {
                        id: true,
                        title: true,
                        authorId: true,
                    },
                },
            },
        });
        return comment;
    }
}

export default new Comments();
