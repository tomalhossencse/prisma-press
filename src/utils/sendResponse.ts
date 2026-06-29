import { type Response } from "express";

type TMeta = {
    page: number;
    limit: number;
    total: number;
};

type TResponse<T> = {
    status: number;
    message: string;
    error?: string;
    data?: T;
    meta?: TMeta;
};

export const sendResponse = async <T>(res: Response, data: TResponse<T>) => {
    res.status(data.status).json({
        success: data.error ? false : true,
        statusCode: data.status,
        message: data.message,
        error: data.error,
        data: data.data,
        meta: data.meta,
    });
};
