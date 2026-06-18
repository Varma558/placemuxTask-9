import cors from "cors";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { analyticsRoutes } from "./routes/analyticsRoutes.js";
import { assessmentRoutes } from "./routes/assessmentRoutes.js";
import { authRoutes } from "./routes/authRoutes.js";
import { dashboardRoutes } from "./routes/dashboardRoutes.js";
import { passportRoutes } from "./routes/passportRoutes.js";
import { profileRoutes } from "./routes/profileRoutes.js";
import { recommendationRoutes } from "./routes/recommendationRoutes.js";
import { scoreRoutes } from "./routes/scoreRoutes.js";
import { sessionRoutes } from "./routes/sessionRoutes.js";
import { adminRoutes } from "./routes/adminRoutes.js";
import { companyRoutes } from "./routes/companyRoutes.js";
import { collegeRoutes } from "./routes/collegeRoutes.js";
import { accessRequestRoutes } from "./routes/accessRequestRoutes.js";
import { errorHandler, notFound } from "./middleware/error.js";

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.frontendUrl, credentials: true }));
app.use(express.json({ limit: "10mb" })); // increased to handle base64 proctoring frames
app.use(cookieParser());
app.use("/uploads", express.static("uploads")); // serve local uploads
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 250 }));

app.get("/health", (_req, res) => res.json({ status: "ok", service: "placemux-backend" }));

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/assessment", assessmentRoutes);
app.use("/api/session", sessionRoutes);
app.use("/api/score", scoreRoutes);
app.use("/api/passport", passportRoutes);
app.use("/api/recommendation", recommendationRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/analytics", analyticsRoutes);

// Multi-Portal Routes
app.use("/api/admin", adminRoutes);
app.use("/api/company", companyRoutes);
app.use("/api/college", collegeRoutes);

// Public Onboarding Routes
app.use("/api/access-request", accessRequestRoutes);

app.use(notFound);
app.use(errorHandler);
