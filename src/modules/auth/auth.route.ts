import { Router } from "express";
import { loginUser, refresh } from "./auth.controller";

const router = Router();

router.post("/login", loginUser);
router.post("/refresh-token", refresh);

export default router;
