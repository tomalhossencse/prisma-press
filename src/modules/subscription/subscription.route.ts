import { Router } from "express";
import {
    createCheckoutSession,
    getSubscriptionStatus,
    handleWebhook,
} from "./subscription.controller";
import { authorizeRole } from "../../middlewares/auth";

const router = Router();

router.post(
    "/checkout",
    authorizeRole("ADMIN", "AUTHOR", "AUTHOR"),
    createCheckoutSession,
);

router.post("/webhook", handleWebhook);

router.get(
    "/status",
    authorizeRole("ADMIN", "AUTHOR", "AUTHOR"),
    getSubscriptionStatus,
);

export default router;
