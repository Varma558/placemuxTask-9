import { success } from "../utils/responseFormat.js";
import * as collegeService from "../services/collegeService.js";
import { asyncHandler } from "../utils/errors.js";

// --- DASHBOARD ---
export const getDashboardMetrics = asyncHandler(async (req, res) => {
  const collegeId = req.user.collegeId;
  if (!collegeId) {
    return res.status(403).json({ success: false, message: "User is not assigned to a college." });
  }
  return success(res, await collegeService.getDashboardMetrics(collegeId));
});

// --- STUDENT MANAGEMENT ---
export const getStudents = asyncHandler(async (req, res) => {
  const collegeId = req.user.collegeId;
  if (!collegeId) return res.status(403).json({ success: false, message: "User is not assigned to a college." });
  
  const filters = {
    page: req.query.page || 1,
    limit: req.query.limit || 12,
    search: req.query.search,
    verifiedStatus: req.query.verifiedStatus, // 'FULLY_VERIFIED', 'PARTIALLY_VERIFIED', 'UNVERIFIED'
    minScore: req.query.minScore,
    placementStatus: req.query.placementStatus // 'PLACED', 'UNPLACED'
  };

  const result = await collegeService.getStudents(collegeId, filters);
  return success(res, result);
});

export const getStudentById = asyncHandler(async (req, res) => {
  const collegeId = req.user.collegeId;
  if (!collegeId) return res.status(403).json({ success: false, message: "User is not assigned to a college." });
  
  const result = await collegeService.getStudentById(collegeId, req.params.id);
  return success(res, result);
});

export const verifyStudent = asyncHandler(async (req, res) => {
  const collegeId = req.user.collegeId;
  if (!collegeId) return res.status(403).json({ success: false, message: "User is not assigned to a college." });
  
  const { enrollmentVerified, profileVerified, resumeVerified } = req.body;
  
  const result = await collegeService.verifyStudent(req.user.id, collegeId, req.params.id, {
    enrollmentVerified,
    profileVerified,
    resumeVerified
  });
  
  return success(res, result);
});
