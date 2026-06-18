import { prisma } from "../config/db.js";
import { requestRecommendations } from "./aiService.js";
import { trackEvent } from "./analyticsService.js";

export const buildRecommendations = async (userId) => {
  const passport = await prisma.skillPassport.findMany({ where: { userId } });
  const skills = Object.fromEntries(passport.map((item) => [item.skillName, item.score]));
  const aiRoles = await requestRecommendations(skills);
  const roles = await prisma.jobRole.findMany();
  const ranked = roles.map((role) => {
    const aiMatch = aiRoles.find((item) => item.roleName === role.roleName);
    if (aiMatch) return { role, matchScore: aiMatch.matchScore };
    const required = role.requiredSkills || {};
    const requiredScores = Object.entries(required);
    const matchScore = requiredScores.length
      ? requiredScores.reduce((sum, [skill, min]) => sum + Math.min(100, ((skills[skill] || 0) / min) * 100), 0) / requiredScores.length
      : 0;
    return { role, matchScore: Number(matchScore.toFixed(2)) };
  }).sort((a, b) => b.matchScore - a.matchScore);
  await Promise.all(ranked.slice(0, 5).map(({ role, matchScore }) =>
    prisma.recommendation.upsert({
      where: { userId_roleId: { userId, roleId: role.id } },
      update: { matchScore },
      create: { userId, roleId: role.id, matchScore }
    })
  ));
  await trackEvent({ userId, eventName: "RECOMMENDATION_VIEWED" });
  return prisma.recommendation.findMany({ where: { userId }, include: { role: true }, orderBy: { matchScore: "desc" } });
};
