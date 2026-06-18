import { prisma } from "../config/db.js";

const calculateCompletion = (profile) => {
  const fields = [profile.college, profile.branch, profile.graduationYear, profile.resumeUrl];
  const social = [profile.linkedinUrl, profile.githubUrl, profile.portfolioUrl, profile.avatarUrl];
  const skills = Array.isArray(profile.skills) && profile.skills.length > 0;
  const completed = fields.filter(Boolean).length + (skills ? 1 : 0);
  const socialCompleted = social.filter(Boolean).length;
  return Math.min(100, 10 + completed * 15 + socialCompleted * 2);
};

export const getProfile = (userId) =>
  prisma.studentProfile.upsert({
    where: { userId },
    update: {},
    create: { userId, profileCompletion: 10 }
  });

export const upsertProfile = async (userId, data) => {
  const current = await getProfile(userId);
  const payload = {
    college: data.college,
    branch: data.branch,
    graduationYear: data.graduationYear ? Number(data.graduationYear) : null,
    skills: data.skills || [],
    linkedinUrl: data.linkedinUrl || null,
    githubUrl: data.githubUrl || null,
    portfolioUrl: data.portfolioUrl || null,
  };
  const profileCompletion = calculateCompletion({ ...current, ...payload });
  return prisma.studentProfile.upsert({
    where: { userId },
    update: { ...payload, profileCompletion },
    create: { userId, ...payload, profileCompletion }
  });
};

export const updateResume = async (userId, resumeUrl) => {
  const current = await getProfile(userId);
  return prisma.studentProfile.update({
    where: { userId },
    data: { resumeUrl, profileCompletion: calculateCompletion({ ...current, resumeUrl }) }
  });
};

export const updateAvatar = async (userId, avatarUrl) => {
  const current = await getProfile(userId);
  return prisma.studentProfile.update({
    where: { userId },
    data: { avatarUrl, profileCompletion: calculateCompletion({ ...current, avatarUrl }) }
  });
};
