import { prisma } from "../config/db.js";

export const getDashboard = async (userId) => {
  const [profile, scores, recommendations, events, topSkills] = await Promise.all([
    prisma.studentProfile.findUnique({ where: { userId } }),
    prisma.score.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    prisma.recommendation.findMany({ where: { userId }, include: { role: true }, orderBy: { matchScore: "desc" }, take: 5 }),
    prisma.analyticsEvent.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.skillPassport.findMany({ where: { userId }, orderBy: { score: "desc" }, take: 5 })
  ]);
  const averageScore = scores.length ? Number((scores.reduce((sum, score) => sum + score.percentage, 0) / scores.length).toFixed(2)) : 0;
  const bestScore = scores.length ? Math.max(...scores.map((s) => s.percentage)) : 0;
  return {
    profileCompletion: profile?.profileCompletion || 0,
    assessmentsTaken: scores.length,
    averageScore,
    bestScore,
    recommendations,
    recentActivity: events,
    topSkills
  };
};
