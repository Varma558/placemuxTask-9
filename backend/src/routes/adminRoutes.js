import express from "express";
import * as controller from "../controllers/adminController.js";
import { requireAuth, requireRole, requirePasswordChangeCompleted } from "../middleware/auth.js";

export const adminRoutes = express.Router();

// All routes require ADMIN role
adminRoutes.use(requireAuth);
adminRoutes.use(requirePasswordChangeCompleted);
adminRoutes.use(requireRole("ADMIN"));

// Dashboard
adminRoutes.get("/dashboard/stats", controller.getDashboardStats);

// User Management
adminRoutes.get("/users", controller.getUsers);
adminRoutes.get("/companies", controller.getCompanies);
adminRoutes.get("/colleges", controller.getColleges);
adminRoutes.post("/users", controller.createUser);
adminRoutes.put("/users/:id", controller.updateUser);
adminRoutes.delete("/users/:id", controller.deleteUser);
adminRoutes.post("/users/:id/reset-password", controller.resetUserPassword);
adminRoutes.patch("/users/:id/status", controller.updateUserStatus);
adminRoutes.get("/sessions", controller.getActiveSessions);

// System Settings
adminRoutes.get("/settings", controller.getSettings);
adminRoutes.put("/settings", controller.updateSettings);

// Assessment Management
adminRoutes.get("/assessments", controller.getAssessments);
adminRoutes.post("/assessments", controller.createAssessment);
adminRoutes.put("/assessments/:id", controller.updateAssessment);
adminRoutes.delete("/assessments/:id", controller.deleteAssessment);

// Question Management
adminRoutes.get("/assessments/:assessmentId/questions", controller.getQuestions);
adminRoutes.post("/assessments/:assessmentId/questions", controller.createQuestion);
adminRoutes.put("/questions/:id", controller.updateQuestion);
adminRoutes.delete("/questions/:id", controller.deleteQuestion);

// Audit Logs
adminRoutes.get("/audit-logs", controller.getAuditLogs);

// --- PROCTORING REVIEW ---
adminRoutes.get("/proctoring", controller.getProctoringQueue);

// --- ACCESS REQUESTS ---
adminRoutes.get("/access-requests", controller.getAccessRequests);
adminRoutes.get("/access-requests/:id", controller.getAccessRequest);
adminRoutes.post("/access-requests/:id/approve", controller.approveAccessRequest);
adminRoutes.post("/access-requests/:id/reject", controller.rejectAccessRequest);
adminRoutes.post("/access-requests/:id/resend-credentials", controller.resendCredentials);
