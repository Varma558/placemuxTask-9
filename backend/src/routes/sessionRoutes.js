import { Router } from "express";
import * as controller from "../controllers/sessionController.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { answerValidator, proctoringValidator } from "../validators/assessmentValidators.js";

export const sessionRoutes = Router();

sessionRoutes.use(requireAuth);
sessionRoutes.post("/start", controller.startSession);
sessionRoutes.get("/:sessionId", controller.getSession);
sessionRoutes.get("/:sessionId/next-question", controller.nextQuestion);
sessionRoutes.post("/:sessionId/answer", answerValidator, validate, controller.answer);
sessionRoutes.post("/:sessionId/autosave", answerValidator, validate, controller.autosave);
sessionRoutes.post("/:sessionId/proctoring-event", proctoringValidator, validate, controller.proctoringEvent);
sessionRoutes.post("/:sessionId/proctoring-frame", controller.proctoringFrame);
sessionRoutes.post("/:sessionId/submit", controller.submit);
