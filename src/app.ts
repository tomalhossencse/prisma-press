import cookieParser from "cookie-parser";
import express, {
    type Application,
    type Request,
    type Response,
    type NextFunction,
} from "express";
const app: Application = express();
import cors from "cors";
import config from "./config";
import users from "./modules/users/user.route";
import authRoutes from "./modules/auth/auth.route";
import postRoutes from "./modules/posts/post.route";
import commentRoutes from "./modules/comments/comment.route";
import { notFound } from "./middlewares/notFound";
import { sendResponse } from "./utils/sendResponse";
import httpStatus from "http-status";
import { globalErrorHandler } from "./middlewares/globalErrorHandler";

app.use(
    cors({
        origin: config.app_url,
        credentials: true,
    }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/", async (req: Request, res: Response) => {
    res.send("Hello world ");
});

app.use("/api/users", users);
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);

app.use(notFound);

app.use(globalErrorHandler);

export default app;
