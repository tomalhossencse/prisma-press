import { PostStatus, Role, User } from "../../generated/prisma/browser";
import { PostWhereInput } from "../../generated/prisma/models";

export interface CreateUserPayload {
    name: string;
    email: string;
    password: string;
    profilePhoto?: string;
}

export type RUser = Omit<User, "password">;

export type JwtPayload = {
    id: string;
    name: string;
    email: string;
    role: Role;
};

export interface ICreatePostPayload {
    title: string;
    content: string;
    thumbnail?: string;
    isFeatured?: boolean;
    isPremium?: boolean;
    status?: PostStatus;
    tags: string[];
}
export interface IUpdatePostPayload {
    title?: string;
    content?: string;
    thumbnail?: string;
    isFeatured?: boolean;
    status?: PostStatus;
    tags?: string[];
}

export interface ICreateCommentPayload {
    content: string;
    postId: string;
}
export interface IUpdateCommentPayload {
    content?: string;
}

export interface IPostQuery extends PostWhereInput {
    // title?: string;
    // content?: string;

    searchTerm?: string;
    page?: string;
    limit?: string;
    sortOrder?: string;
    sortBy?: string;
}
