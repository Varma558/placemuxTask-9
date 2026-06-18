import { Router } from "express";
import { recommendations } from "../controllers/recommendationController.js";
import { requireAuth } from "../middleware/auth.js";

export const recommendationRoutes = Router();
recommendationRoutes.get("/me", requireAuth, recommendations);
recommendationRoutes.post("/generate", requireAuth, recommendations);
