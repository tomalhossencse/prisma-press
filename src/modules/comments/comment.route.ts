import { Router } from "express";
import commentController from "./comment.controller";
import { authorizeRole } from "../../middlewares/auth";

const router = Router();

router.get("/author/:authorId", commentController.getAuthorComments);
router.post(
    "/",
    authorizeRole("USER", "AUTHOR", "ADMIN"),
    commentController.createComment,
);

router.get("/:commentId", commentController.getSingleComment);
router.patch(
    "/:commentId",
    authorizeRole("USER", "AUTHOR", "ADMIN"),
    commentController.updateComment,
);
router.delete(
    "/:commentId",
    authorizeRole("USER", "AUTHOR", "ADMIN"),
    commentController.deleteComment,
);

router.patch(
    "/:commentId/moderate",
    authorizeRole("ADMIN"),
    commentController.moderateComment,
);

export default router;
