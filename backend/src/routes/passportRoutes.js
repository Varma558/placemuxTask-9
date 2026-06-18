import { Router } from "express";
import { passport } from "../controllers/passportController.js";
import { requireAuth } from "../middleware/auth.js";

export const passportRoutes = Router();
passportRoutes.get("/me", requireAuth, passport);
