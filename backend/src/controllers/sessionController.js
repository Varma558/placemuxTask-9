import { success } from "../utils/responseFormat.js";
import * as assessmentService from "../services/assessmentService.js";
import { analyzeProctoringFrame } from "../services/aiService.js";
import { asyncHandler } from "../utils/errors.js";

export const startSession = asyncHandler(async (req, res) => {
  return success(res, await assessmentService.startSession(req.user.id, req.body.assessmentId), "Created", 201);
});

export const getSession = asyncHandler(async (req, res) => {
  return success(res, await assessmentService.getSession(req.user.id, req.params.sessionId));
});

export const nextQuestion = asyncHandler(async (req, res) => {
  return success(res, await assessmentService.getNextQuestion(req.user.id, req.params.sessionId));
});

export const answer = asyncHandler(async (req, res) => {
  return success(res, await assessmentService.saveAnswer(req.user.id, req.params.sessionId, req.body));
});

export const autosave = asyncHandler(async (req, res) => {
  return success(res, await assessmentService.saveAnswer(req.user.id, req.params.sessionId, req.body));
});

export const proctoringEvent = asyncHandler(async (req, res) => {
  return success(res, await assessmentService.recordProctoringEvent(req.user.id, req.params.sessionId, req.body), "Created", 201);
});

export const proctoringFrame = asyncHandler(async (req, res) => {
  const analysis = await analyzeProctoringFrame(req.body);
  const event = await assessmentService.recordProctoringEvent(req.user.id, req.params.sessionId, {
    eventType: analysis.eventType,
    confidenceScore: analysis.confidenceScore,
    metadata: analysis
  });
  return success(res, event, "Created", 201);
});

export const submit = asyncHandler(async (req, res) => {
  return success(res, await assessmentService.submitSession(req.user.id, req.params.sessionId));
});
