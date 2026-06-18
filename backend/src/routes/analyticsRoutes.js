import { Router } from "express";
import * as controller from "../controllers/analyticsController.js";
import { requireAuth } from "../middleware/auth.js";

export const analyticsRoutes = Router();
analyticsRoutes.post("/event", requireAuth, controller.createEvent);
analyticsRoutes.get("/me", requireAuth, controller.myEvents);
analyticsRoutes.get("/dashboard", requireAuth, controller.getAnalyticsDashboard);
