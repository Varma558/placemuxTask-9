import rateLimit from "express-rate-limit";
import { errorResponse } from "../utils/responseFormat.js";

const handler = (req, res, next, options) => {
  return errorResponse(res, options.message, options.statusCode);
};

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 login requests per `window`
  message: "Too many login attempts from this IP, please try again after 15 minutes",
  handler
});

export const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 5, // Limit each IP to 5 OTP verifications/resends per `window`
  message: "Too many OTP requests from this IP, please try again after 10 minutes",
  handler
});
