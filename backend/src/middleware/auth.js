import jwt from "jsonwebtoken";
import { prisma } from "../config/db.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/errors.js";

import { sessionTracker } from "./sessionTracker.js";

export const requireAuth = async (req, res, next) => {
  try {
    let token = req.cookies?.placemux_access_token;
    if (!token) {
      const header = req.headers.authorization || "";
      token = header.startsWith("Bearer ") ? header.slice(7) : null;
    }
    if (!token) throw new AppError("Missing access token", 401);
    const payload = jwt.verify(token, env.jwtAccessSecret);
    const user = await prisma.user.findUnique({ where: { id: Number(payload.sub) } });
    if (!user || user.isDeleted) throw new AppError("User not found", 401);
    req.user = user;
    
    // Track session activity asynchronously
    sessionTracker(req, res, () => {});
    
    next();
  } catch (error) {
    next(error instanceof AppError ? error : new AppError("Invalid or expired token", 401));
  }
};

export const requireRole = (...roles) => (req, _res, next) => {
  const mappedRoles = roles.map(r => r === "INSTRUCTOR" ? "COLLEGE_ADMIN" : r);
  if (!mappedRoles.includes(req.user.role)) return next(new AppError("Forbidden", 403));
  return next();
};

export const requirePasswordChangeCompleted = (req, res, next) => {
  if (req.user && req.user.mustChangePassword) {
    return res.status(403).json({
      success: false,
      message: "Password change required"
    });
  }
  next();
};
