import express from "express";
import { getStudents, getStudentById, verifyStudent, getDashboardMetrics } from "../controllers/collegeController.js";
import { 
  getPlacements, 
  createOffPlatformPlacement, 
  deleteOffPlatformPlacement, 
  getAnalyticsOverview, 
  getAssessmentMonitoring, 
  getRecruiterActivity 
} from "../controllers/collegeAnalyticsController.js";
import { requireAuth, requireRole, requirePasswordChangeCompleted } from "../middleware/auth.js";

export const collegeRoutes = express.Router();

// Require authenticated user with COLLEGE_ADMIN role
collegeRoutes.use(requireAuth);
collegeRoutes.use(requirePasswordChangeCompleted);
collegeRoutes.use(requireRole("COLLEGE_ADMIN"));

// Dashboard (existing)
collegeRoutes.get("/dashboard", getDashboardMetrics);

// Student Management
collegeRoutes.get("/students", getStudents);
collegeRoutes.get("/students/:id", getStudentById);
collegeRoutes.put("/students/:id/verify", verifyStudent);

// Analytics & Placement Tracking
collegeRoutes.get("/placements", getPlacements);
collegeRoutes.post("/placements/off-platform", createOffPlatformPlacement);
collegeRoutes.delete("/placements/off-platform/:id", deleteOffPlatformPlacement);

collegeRoutes.get("/analytics/overview", getAnalyticsOverview);
collegeRoutes.get("/analytics/assessments", getAssessmentMonitoring);
collegeRoutes.get("/analytics/recruiter-activity", getRecruiterActivity);
