import { success } from "../utils/responseFormat.js";
import { prisma } from "../config/db.js";
import { asyncHandler } from "../utils/errors.js";

export const myScores = asyncHandler(async (req, res) => {
  return success(res, await prisma.score.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: "desc" } }));
});

export const sessionScore = asyncHandler(async (req, res) => {
  return success(res, await prisma.score.findFirst({ where: { userId: req.user.id, sessionId: Number(req.params.sessionId) } }));
});
