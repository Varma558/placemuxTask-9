import { success } from "../utils/responseFormat.js";
import * as adminService from "../services/adminService.js";
import { asyncHandler } from "../utils/errors.js";

// --- DASHBOARD ---
export const getDashboardStats = asyncHandler(async (req, res) => {
  return success(res, await adminService.getDashboardStats());
});

// --- USER MANAGEMENT ---
export const getUsers = asyncHandler(async (req, res) => {
  const { page, limit, search, role } = req.query;
  return success(res, await adminService.listUsers({ page, limit, search, role }));
});

export const getCompanies = asyncHandler(async (req, res) => {
  return success(res, await adminService.listCompanies());
});

export const getColleges = asyncHandler(async (req, res) => {
  return success(res, await adminService.listColleges());
});

export const getActiveSessions = asyncHandler(async (req, res) => {
  const { page, limit, search } = req.query;
  return success(res, await adminService.listActiveSessions({ page, limit, search }));
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  return success(res, await adminService.updateUserStatus(req.user.id, req.params.id, req.body));
});

export const createUser = asyncHandler(async (req, res) => {
  return success(res, await adminService.createUser(req.user.id, req.body), "Created", 201);
});

export const updateUser = asyncHandler(async (req, res) => {
  return success(res, await adminService.updateUser(req.user.id, req.params.id, req.body));
});

export const deleteUser = asyncHandler(async (req, res) => {
  return success(res, await adminService.deleteUser(req.user.id, req.params.id));
});

export const resetUserPassword = asyncHandler(async (req, res) => {
  return success(res, await adminService.resetUserPassword(req.user.id, req.params.id));
});

// --- SYSTEM SETTINGS ---
export const getSettings = asyncHandler(async (req, res) => {
  return success(res, await adminService.getSettings());
});

export const updateSettings = asyncHandler(async (req, res) => {
  return success(res, await adminService.updateSettings(req.body));
});

// --- ASSESSMENT MANAGEMENT ---
export const getAssessments = asyncHandler(async (req, res) => {
  const { page, limit, search } = req.query;
  return success(res, await adminService.listAssessments({ page, limit, search }));
});

export const createAssessment = asyncHandler(async (req, res) => {
  return success(res, await adminService.createAssessment(req.body), "Created", 201);
});

export const updateAssessment = asyncHandler(async (req, res) => {
  return success(res, await adminService.updateAssessment(req.params.id, req.body));
});

export const deleteAssessment = asyncHandler(async (req, res) => {
  return success(res, await adminService.deleteAssessment(req.params.id));
});

// --- QUESTION MANAGEMENT ---
export const getQuestions = asyncHandler(async (req, res) => {
  return success(res, await adminService.listQuestions(req.params.assessmentId));
});

export const createQuestion = asyncHandler(async (req, res) => {
  return success(res, await adminService.createQuestion(req.params.assessmentId, req.body), "Created", 201);
});

export const updateQuestion = asyncHandler(async (req, res) => {
  return success(res, await adminService.updateQuestion(req.params.id, req.body));
});

export const deleteQuestion = asyncHandler(async (req, res) => {
  return success(res, await adminService.deleteQuestion(req.params.id));
});

// --- AUDIT LOGS ---
export const getAuditLogs = asyncHandler(async (req, res) => {
  const { page, limit, search } = req.query;
  return success(res, await adminService.listAuditLogs({ page, limit, search }));
});

// --- PROCTORING REVIEW ---
export const getProctoringQueue = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  return success(res, await adminService.listProctoringSessions({ page, limit }));
});

// --- ACCESS REQUESTS ---
export const getAccessRequests = asyncHandler(async (req, res) => {
  const { page, limit, status, type } = req.query;
  return success(res, await adminService.listAccessRequests({ page, limit, status, type }));
});

export const getAccessRequest = asyncHandler(async (req, res) => {
  return success(res, await adminService.getAccessRequest(req.params.id));
});

export const approveAccessRequest = asyncHandler(async (req, res) => {
  return success(res, await adminService.approveAccessRequest(req.user.id, req.params.id));
});

export const rejectAccessRequest = asyncHandler(async (req, res) => {
  return success(res, await adminService.rejectAccessRequest(req.user.id, req.params.id, req.body.reason));
});

export const resendCredentials = asyncHandler(async (req, res) => {
  return success(res, await adminService.resendCredentials(req.user.id, req.params.id));
});
