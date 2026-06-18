import { Router } from "express";
import * as controller from "../controllers/assessmentController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { assessmentValidator, questionValidator } from "../validators/assessmentValidators.js";

export const assessmentRoutes = Router();

assessmentRoutes.use(requireAuth);
assessmentRoutes.get("/", controller.listAssessments);
assessmentRoutes.get("/:id", controller.getAssessment);
assessmentRoutes.post("/", requireRole("ADMIN"), assessmentValidator, validate, controller.createAssessment);
assessmentRoutes.put("/:id", requireRole("ADMIN"), assessmentValidator, validate, controller.updateAssessment);
assessmentRoutes.delete("/:id", requireRole("ADMIN"), controller.deleteAssessment);
assessmentRoutes.post("/:id/questions", requireRole("ADMIN"), questionValidator, validate, controller.createQuestion);
assessmentRoutes.put("/questions/:id", requireRole("ADMIN"), questionValidator, validate, controller.updateQuestion);
assessmentRoutes.delete("/questions/:id", requireRole("ADMIN"), controller.deleteQuestion);
