import { success } from "../utils/responseFormat.js";
import { prisma } from "../config/db.js";
import * as assessmentService from "../services/assessmentService.js";
import { asyncHandler, AppError } from "../utils/errors.js";

export const listAssessments = asyncHandler(async (_req, res) => {
  return success(res, await assessmentService.listAssessments());
});

export const getAssessment = asyncHandler(async (req, res) => {
  const assessment = await prisma.assessment.findUnique({
    where: { id: Number(req.params.id) },
    include: { questions: req.user?.role === "ADMIN" }
  });
  if (!assessment) throw new AppError("Assessment not found", 404);
  return success(res, assessment);
});

export const createAssessment = asyncHandler(async (req, res) => {
  const assessment = await prisma.assessment.create({
    data: {
      title: req.body.title,
      description: req.body.description,
      durationMinutes: Number(req.body.durationMinutes),
      totalQuestions: Number(req.body.totalQuestions),
      status: req.body.status || "DRAFT"
    }
  });
  return success(res, assessment, "Created", 201);
});

export const updateAssessment = asyncHandler(async (req, res) => {
  return success(res, await prisma.assessment.update({ where: { id: Number(req.params.id) }, data: req.body }));
});

export const deleteAssessment = asyncHandler(async (req, res) => {
  await prisma.assessment.delete({ where: { id: Number(req.params.id) } });
  return res.status(204).send();
});

export const createQuestion = asyncHandler(async (req, res) => {
  const question = await prisma.question.create({
    data: { ...req.body, assessmentId: Number(req.params.id) }
  });
  return success(res, question, "Created", 201);
});

export const updateQuestion = asyncHandler(async (req, res) => {
  return success(res, await prisma.question.update({ where: { id: Number(req.params.id) }, data: req.body }));
});

export const deleteQuestion = asyncHandler(async (req, res) => {
  await prisma.question.delete({ where: { id: Number(req.params.id) } });
  return res.status(204).send();
});
