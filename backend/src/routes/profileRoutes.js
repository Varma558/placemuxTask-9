import { Router } from "express";
import multer from "multer";
import * as controller from "../controllers/profileController.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { profileValidator } from "../validators/profileValidators.js";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

export const profileRoutes = Router();

profileRoutes.use(requireAuth);
profileRoutes.get("/me", controller.getProfile);
profileRoutes.put("/me", profileValidator, validate, controller.updateProfile);
profileRoutes.post("/resume", upload.single("resume"), controller.uploadResume);
profileRoutes.post("/avatar", upload.single("avatar"), controller.uploadAvatar);
