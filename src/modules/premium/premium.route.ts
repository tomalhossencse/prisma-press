import { Router } from "express";
import { getPremiumPost } from "./premium.controller";
import { authorizeRole } from "../../middlewares/auth";
import { premiumGuard } from "../../middlewares/primiumGuard";

const router = Router();

router.get(
    "/",
    authorizeRole("ADMIN", "USER", "AUTHOR"),
    premiumGuard,
    getPremiumPost,
);

export default router;
