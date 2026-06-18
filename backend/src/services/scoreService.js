import { prisma } from "../config/db.js";

export const recalculateStudentScores = async (userId) => {
  // 1. Calculate Passport Score (average of all verified passports)
  const passports = await prisma.skillPassport.findMany({
    where: { userId }
  });
  const currentPassportScore = passports.length 
    ? passports.reduce((sum, p) => sum + p.score, 0) / passports.length
    : 0;

  // 2. Calculate Assessment Average (average of all verified assessment scores)
  const scores = await prisma.score.findMany({
    where: { userId, verified: true }
  });
  const currentAssessmentAverage = scores.length
    ? scores.reduce((sum, s) => sum + s.percentage, 0) / scores.length
    : 0;

  // 3. Calculate Job Readiness Score: (Assessment Average * 0.6) + (Passport Score * 0.4)
  const currentReadinessScore = (currentAssessmentAverage * 0.6) + (currentPassportScore * 0.4);

  // Update profile
  await prisma.studentProfile.updateMany({
    where: { userId },
    data: {
      currentReadinessScore,
      currentAssessmentAverage,
      currentPassportScore
    }
  });

  return { currentReadinessScore, currentAssessmentAverage, currentPassportScore };
};
