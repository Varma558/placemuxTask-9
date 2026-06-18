import { Router } from "express";
import * as controller from "../controllers/scoreController.js";
import { requireAuth } from "../middleware/auth.js";

export const scoreRoutes = Router();
scoreRoutes.get("/me", requireAuth, controller.myScores);
scoreRoutes.get("/session/:sessionId", requireAuth, controller.sessionScore);
