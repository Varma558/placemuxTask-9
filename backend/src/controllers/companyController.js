import { success } from "../utils/responseFormat.js";
import * as companyService from "../services/companyService.js";
import { asyncHandler } from "../utils/errors.js";

// --- DASHBOARD ---
export const getDashboard = asyncHandler(async (req, res) => {
  const companyId = req.user.companyId;
  return success(res, await companyService.getDashboardMetrics(companyId));
});

// --- JOBS ---
export const getJobs = asyncHandler(async (req, res) => {
  const { page, limit, search, status } = req.query;
  return success(res, await companyService.listJobs(req.user.companyId, { page, limit, search, status }));
});

export const getJobById = asyncHandler(async (req, res) => {
  return success(res, await companyService.getJobById(req.user.companyId, req.params.id));
});

export const createJob = asyncHandler(async (req, res) => {
  return success(res, await companyService.createJob(req.user.companyId, req.user.id, req.body), "Created", 201);
});

export const updateJob = asyncHandler(async (req, res) => {
  return success(res, await companyService.updateJob(req.user.companyId, req.user.id, req.params.jobId, req.body));
});

export const updateJobStatus = asyncHandler(async (req, res) => {
  return success(res, await companyService.updateJobStatus(req.user.companyId, req.user.id, req.params.jobId, req.body.status));
});

// --- CANDIDATES ---
export const getCandidates = asyncHandler(async (req, res) => {
  const { page, limit, search, skills, college, minScore, verifiedStatus } = req.query;
  return success(res, await companyService.listCandidates(req.user.companyId, { page, limit, search, skills, college, minScore, verifiedStatus }));
});

export const getCandidateProfile = asyncHandler(async (req, res) => {
  return success(res, await companyService.getCandidateProfile(req.user.companyId, req.params.id));
});

// --- APPLICATIONS ---
export const updateApplicationStatus = asyncHandler(async (req, res) => {
  return success(res, await companyService.updateApplicationStatus(req.user.companyId, req.user.id, req.params.id, req.body.status));
});

export const deleteJob = asyncHandler(async (req, res) => {
  return success(res, await companyService.deleteJob(req.user.companyId, req.user.id, req.params.id));
});
