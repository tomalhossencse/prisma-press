import { Router } from "express";
import { getMyProfile, register, updateMyProfile } from "./user.controller";
import { authorizeRole } from "../../middlewares/auth";

const router = Router();

router.post("/register", register);

router.post("/me", authorizeRole("AUTHOR", "USER", "ADMIN"), getMyProfile);

router.put(
    "/my-profile",
    authorizeRole("AUTHOR", "USER", "ADMIN"),
    updateMyProfile,
);

export default router;
