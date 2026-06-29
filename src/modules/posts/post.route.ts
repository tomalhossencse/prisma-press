import { Router } from "express";
import postController from "./post.controller";
import { authorizeRole } from "../../middlewares/auth";

const router = Router();

router.post(
    "/",
    authorizeRole("USER", "AUTHOR", "ADMIN"),
    postController.createPost,
);
router.get("/", postController.getPosts);
router.get("/stats", authorizeRole("ADMIN"), postController.getPostStats);

router.get(
    "/my-posts",
    authorizeRole("USER", "AUTHOR", "ADMIN"),
    postController.getMyPosts,
);

router.get("/:postId", postController.getSinglePost);

router.patch(
    "/:postId",
    authorizeRole("USER", "AUTHOR", "ADMIN"),
    postController.updatePost,
);

router.delete(
    "/:postId",
    authorizeRole("USER", "AUTHOR", "ADMIN"),
    postController.deletePost,
);

export default router;
