import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import { getProfile, updateMyProfile } from "../controllers/profile.controllers.js";
import { getMyOnboarding, updateMyOnboarding } from "../controllers/onboarding.controllers.js";

const router = Router();
router.get("/:username", getProfile);
router.patch("/me/profile", authMiddleware(), updateMyProfile);
router.get("/me/onboarding", authMiddleware(), getMyOnboarding);
router.patch("/me/onboarding", authMiddleware(), updateMyOnboarding);
export default router;
