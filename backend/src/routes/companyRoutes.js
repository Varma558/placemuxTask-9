import express from "express";
import * as controller from "../controllers/companyController.js";
import { requireAuth, requireRole, requirePasswordChangeCompleted } from "../middleware/auth.js";

export const companyRoutes = express.Router();

// All routes require COMPANY_ADMIN or RECRUITER role
companyRoutes.use(requireAuth);
companyRoutes.use(requirePasswordChangeCompleted);
companyRoutes.use(requireRole("COMPANY_ADMIN", "RECRUITER"));

// Middleware to ensure user has a companyId
companyRoutes.use((req, res, next) => {
  if (!req.user.companyId) {
    return res.status(403).json({ message: "You are not associated with any company." });
  }
  next();
});

// Dashboard
companyRoutes.get("/dashboard", controller.getDashboard);

// Jobs
companyRoutes.get("/jobs", controller.getJobs);
companyRoutes.post("/jobs", controller.createJob);
companyRoutes.get("/jobs/:id", controller.getJobById);
companyRoutes.put("/jobs/:id", controller.updateJob);
companyRoutes.delete("/jobs/:id", controller.deleteJob);
companyRoutes.patch("/jobs/:id/status", controller.updateJobStatus);

// Candidates
companyRoutes.get("/candidates", controller.getCandidates);
companyRoutes.get("/candidates/:id", controller.getCandidateProfile);

// Applications
companyRoutes.patch("/applications/:id/status", controller.updateApplicationStatus);
