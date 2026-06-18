import { Router } from "express";
import * as controller from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { loginValidator, registerValidator } from "../validators/authValidators.js";

import { loginLimiter, otpLimiter } from "../middleware/rateLimiter.js";

export const authRoutes = Router();

authRoutes.post("/register", loginLimiter, registerValidator, validate, controller.register);
authRoutes.post("/login", loginLimiter, loginValidator, validate, controller.login);
authRoutes.post("/verify-otp", otpLimiter, controller.verifyOtp);
authRoutes.post("/resend-otp", otpLimiter, controller.resendOtp);
authRoutes.post("/forgot-password", otpLimiter, controller.forgotPassword);
authRoutes.post("/verify-reset-otp", otpLimiter, controller.verifyResetOtp);
authRoutes.post("/reset-password", otpLimiter, controller.resetPassword);
authRoutes.post("/refresh", controller.refresh);
authRoutes.post("/logout", requireAuth, controller.logout);
authRoutes.get("/me", requireAuth, controller.me);
authRoutes.post("/force-change-password", requireAuth, controller.forceChangePassword);
