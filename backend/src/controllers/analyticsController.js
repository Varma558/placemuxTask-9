import { success } from "../utils/responseFormat.js";
import { prisma } from "../config/db.js";
import { trackEvent } from "../services/analyticsService.js";
import { asyncHandler } from "../utils/errors.js";

export const createEvent = asyncHandler(async (req, res) => {
  return success(res, await trackEvent({ userId: req.user.id, eventName: req.body.eventName, metadata: req.body.metadata || {} }), "Created", 201);
});

export const myEvents = asyncHandler(async (req, res) => {
  return success(res, await prisma.analyticsEvent.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: "desc" } }));
});

export const getAnalyticsDashboard = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const [scores, skills, recommendations, proctoringEvents, events] = await Promise.all([
    prisma.score.findMany({
      where: { userId },
      include: { session: { include: { assessment: { select: { title: true } } } } },
      orderBy: { createdAt: "asc" }
    }),
    prisma.skillPassport.findMany({ where: { userId }, orderBy: { score: "desc" } }),
    prisma.recommendation.findMany({ where: { userId }, include: { role: true }, orderBy: { matchScore: "desc" } }),
    prisma.proctoringEvent.findMany({
      where: { session: { userId } },
      orderBy: { createdAt: "desc" },
      take: 100
    }),
    prisma.analyticsEvent.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 20 })
  ]);

  // Score trend data
  const scoreTrend = scores.map((s, idx) => ({
    attempt: idx + 1,
    score: s.percentage,
    title: s.session?.assessment?.title || `Assessment ${idx + 1}`,
    date: s.createdAt,
    correctAnswers: s.correctAnswers,
    wrongAnswers: s.wrongAnswers
  }));

  // Proctoring event summary
  const proctoringMap = {};
  proctoringEvents.forEach((e) => {
    proctoringMap[e.eventType] = (proctoringMap[e.eventType] || 0) + 1;
  });
  const proctoringBreakdown = Object.entries(proctoringMap).map(([name, count]) => ({ name, count }));

  // Summary stats
  const totalAssessments = scores.length;
  const averageScore = totalAssessments ? Number((scores.reduce((sum, s) => sum + s.percentage, 0) / totalAssessments).toFixed(1)) : 0;
  const verified = scores.filter((s) => s.verified).length;
  const integrityRate = totalAssessments ? Number(((verified / totalAssessments) * 100).toFixed(1)) : 0;

  res.json({
    scoreTrend,
    skills,
    recommendations,
    proctoringBreakdown,
    recentEvents: events,
    summary: { totalAssessments, averageScore, verified, integrityRate, skillsCount: skills.length }
  });
});
