import { PostWhereInput } from "../../../generated/prisma/models";
import { prisma } from "../../lib/prisma";
import {
    ICreatePostPayload,
    IPostQuery,
    IUpdatePostPayload,
} from "../../types";

class Posts {
    async createPostIntoDB(payload: ICreatePostPayload, userId: string) {
        const user = await prisma.user.findUniqueOrThrow({
            where: {
                id: userId,
            },
            include: {
                subscription: true,
            },
        });
        if (payload.isPremium && user.subscription?.status !== "ACTIVE") {
            throw new Error(
                "You are not premium user.So you can not create Premium content",
            );
        }
        const result = await prisma.post.create({
            data: {
                ...payload,
                authorId: userId,
            },
        });

        return result;
    }

    async getPostFromDB(query: IPostQuery) {
        const limit = query.limit ? Number(query.limit) : 10;
        const page = query.page ? Number(query.page) : 1;
        const skip = (page - 1) * limit;
        const sortBy = query.sortBy ? query.sortBy : "createdAt";
        const sortOrder = query.sortOrder ? query.sortOrder : "desc";
        const andConditions: PostWhereInput[] = [];

        if (query.searchTerm) {
            andConditions.push({
                OR: [
                    {
                        title: {
                            contains: query.searchTerm,
                            mode: "insensitive",
                        },
                    },
                    {
                        content: {
                            contains: query.searchTerm,
                            mode: "insensitive",
                        },
                    },
                ],
            });
        }

        if (query.content) {
            andConditions.push({ title: query.title });
        }

        if (query.content) {
            andConditions.push({
                content: query.content,
            });
        }

        if (query.authorId) {
            andConditions.push({
                authorId: query.authorId,
            });
        }

        if (query.isFeatured) {
            andConditions.push({
                isFeatured: Boolean(query.isFeatured),
            });
        }

        if (query.tags) {
            andConditions.push({
                tags: {
                    hasSome: JSON.parse(query.tags as string),
                },
            });
        }

        if (query.status) {
            andConditions.push({
                status: query.status,
            });
        }

        andConditions.push({
            isPremium: false,
        });

        const posts = await prisma.post.findMany({
            // filtering and exact match without AND operator
            // where :{
            //      title: "My Third Post",
            //     content: "Third of the post goes here",
            // }

            // filtering and exact match with AND operator
            // where: {
            //     AND: [
            //         {
            //             title: "My Third Post",
            //         },
            //         {
            //             content: "Third of the post goes here.",
            //         },
            //         {
            //             tags: {
            //                 has: "prisma",
            //             },
            //         },
            //     ],
            // },

            // searching and partial match

            // where: {
            //     title: {
            //         contains: "Third",
            //         mode: "insensitive",
            //     },
            //     content: {
            //         contains: "Third",
            //         mode: "insensitive",
            //     },
            // },

            // searching and partial match with or operator

            // where: {
            //     OR: [
            //         {
            //             title: {
            //                 contains: "Third",
            //                 mode: "insensitive",
            //             },
            //         },
            //         {
            //             content: {
            //                 contains: "Third",
            //                 mode: "insensitive",
            //             },
            //         },
            //     ],
            // },

            // combining search and filtering

            // where: {
            //     // filtering & searching combind
            //     AND: [
            //         {
            //             // searching
            //             OR: [
            //                 {
            //                     title: {
            //                         contains: "Third",
            //                         mode: "insensitive",
            //                     },
            //                 },
            //                 {
            //                     content: {
            //                         contains: "Third",
            //                         mode: "insensitive",
            //                     },
            //                 },
            //             ],
            //         },
            //         // filtering
            //         {
            //             title: "My Third Post",
            //         },
            //         {
            //             content: "Third of the post goes here.",
            //         },
            //     ],
            // },

            //------- pagination-----
            // take: 1,
            // skip: 0,

            // sorting in ascending and descending order
            // orderBy: {
            //     createdAt: "desc",
            //     title: "asc",
            //     content: "desc",
            // },

            // dynamic searching , filtering,
            // where: {
            //     AND: [
            //         // searchTerm searching
            //         query.searchTerm
            //             ? {
            //                   OR: [
            //                       {
            //                           title: {
            //                               contains: query.searchTerm,
            //                               mode: "insensitive",
            //                           },
            //                       },
            //                       {
            //                           content: {
            //                               contains: query.searchTerm,
            //                               mode: "insensitive",
            //                           },
            //                       },
            //                   ],
            //               }
            //             : {},

            //         // title filtering
            //         query.title ? { title: query.title } : {},
            //         // content filtering
            //         query.content ? { title: query.content } : {},
            //     ],
            // },

            where: {
                AND: andConditions,
            },

            // sorting & pagination
            take: limit,
            skip: skip,

            orderBy: {
                [sortBy]: sortOrder,
            },

            include: {
                author: {
                    omit: {
                        password: true,
                    },
                },
                comments: true,
            },
        });

        const totalPostCount = await prisma.post.count({
            where: {
                AND: andConditions,
            },
        });

        return {
            data: posts,
            meta: {
                page: page,
                limit: limit,
                total: totalPostCount,
                totalPages: Math.ceil(totalPostCount / limit),
            },
        };
    }
    // better approch
    async getSiglePostFromDB(postId: string) {
        const transactionResult = await prisma.$transaction(async (tx) => {
            await tx.post.update({
                where: {
                    id: postId,
                },
                data: {
                    views: {
                        increment: 1,
                    },
                },
            });

            const post = await tx.post.findFirstOrThrow({
                where: {
                    id: postId,
                    isPremium: false,
                },
                include: {
                    author: {
                        omit: {
                            password: true,
                        },
                    },
                    comments: {
                        where: {
                            status: "APPROVED",
                        },
                        orderBy: {
                            createdAt: "desc",
                        },
                    },
                    _count: {
                        select: {
                            comments: true,
                        },
                    },
                },
            });

            return post;
        });

        return transactionResult;
    }
    // normal approch

    // async getSiglePostFromDB(postId: string) {
    //     await prisma.post.update({
    //         where: {
    //             id: postId,
    //         },
    //         data: {
    //             views: {
    //                 increment: 1,
    //             },
    //         },
    //     });

    //     const post = await prisma.post.findFirstOrThrow({
    //         where: {
    //             id: postId,
    //         },
    //         include: {
    //             author: {
    //                 omit: {
    //                     password: true,
    //                 },
    //             },
    //             comments: {
    //                 where: {
    //                     status: "APPROVED",
    //                 },
    //                 orderBy: {
    //                     createdAt: "desc",
    //                 },
    //             },
    //             _count: {
    //                 select: {
    //                     comments: true,
    //                 },
    //             },
    //         },
    //     });

    //     return post;
    // }

    async getMyPostFromDB(authorId: string) {
        const result = await prisma.post.findMany({
            where: {
                authorId,
            },
            orderBy: {
                createdAt: "desc",
            },
            include: {
                comments: true,
                author: {
                    omit: {
                        password: true,
                    },
                },
                _count: {
                    select: {
                        comments: true,
                    },
                },
            },
        });

        return result;
    }

    async updatePostIntoDB(
        postId: string,
        payload: IUpdatePostPayload,
        authorId: string,
        isAdmin: boolean,
    ) {
        const post = await prisma.post.findFirstOrThrow({
            where: {
                id: postId,
            },
        });

        if (!isAdmin && post.authorId !== authorId) {
            throw new Error("You are not the ower of this post");
        }

        const result = await prisma.post.update({
            where: {
                id: postId,
            },
            data: payload,
            include: {
                comments: true,
                author: {
                    omit: {
                        password: true,
                    },
                },
            },
        });

        return result;
    }

    async deletePostFromDB(postId: string, authorId: string, isAdmin: boolean) {
        const post = await prisma.post.findFirstOrThrow({
            where: {
                id: postId,
            },
        });

        if (!isAdmin && post.authorId !== authorId) {
            throw new Error("You are not the ower of this post");
        }

        await prisma.post.delete({
            where: {
                id: postId,
            },
        });
    }
    // normal approch
    // async getPostStatsFromDB() {
    //     const transactionResult = await prisma.$transaction(async (tx) => {
    //         const totalPosts = await tx.post.count();

    //         const totalPublishedPost = await tx.post.count({
    //             where: {
    //                 status: "PUBLISHED",
    //             },
    //         });

    //         const totalDraftPost = await tx.post.count({
    //             where: {
    //                 status: "DRAFT",
    //             },
    //         });

    //         const totalArchivedPost = await tx.post.count({
    //             where: {
    //                 status: "ARCHIVED",
    //             },
    //         });

    //         const totalComments = await tx.comment.count();

    //         const totalApprovedComments = await tx.comment.count({
    //             where: {
    //                 status: "APPROVED",
    //             },
    //         });

    //         const totalRejectedComments = await tx.comment.count({
    //             where: {
    //                 status: "REJECTED",
    //             },
    //         });

    //         const totalPostViewsAggregate = await tx.post.aggregate({
    //             _sum: {
    //                 views: true,
    //             },
    //         });

    //         const totalPostViews = totalPostViewsAggregate._sum.views;

    //         return {
    //             totalPosts,
    //             totalPublishedPost,
    //             totalDraftPost,
    //             totalArchivedPost,
    //             totalComments,
    //             totalApprovedComments,
    //             totalRejectedComments,
    //             totalPostViews,
    //         };
    //     });

    //     return transactionResult;
    // }

    // optimize
    async getPostStatsFromDB() {
        const transactionResult = await prisma.$transaction(async (tx) => {
            const [
                totalPosts,
                totalPublishedPost,
                totalDraftPost,
                totalArchivedPost,
                totalComments,
                totalApprovedComments,
                totalRejectedComments,
                totalPostViewsAggregate,
            ] = await Promise.all([
                await tx.post.count(),

                await tx.post.count({
                    where: {
                        status: "PUBLISHED",
                    },
                }),

                await tx.post.count({
                    where: {
                        status: "DRAFT",
                    },
                }),

                await tx.post.count({
                    where: {
                        status: "ARCHIVED",
                    },
                }),

                await tx.comment.count(),

                await tx.comment.count({
                    where: {
                        status: "APPROVED",
                    },
                }),

                await tx.comment.count({
                    where: {
                        status: "REJECTED",
                    },
                }),

                await tx.post.aggregate({
                    _sum: {
                        views: true,
                    },
                }),
            ]);

            return {
                totalPosts,
                totalPublishedPost,
                totalDraftPost,
                totalArchivedPost,
                totalComments,
                totalApprovedComments,
                totalRejectedComments,
                totalPostViews: totalPostViewsAggregate._sum.views,
            };
        });

        return transactionResult;
    }
}

export default new Posts();
