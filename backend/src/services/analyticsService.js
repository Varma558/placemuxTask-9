import { prisma } from "../config/db.js";

export const trackEvent = async ({ userId = null, eventName, metadata = {} }) => {
  if (!eventName) return null;
  return prisma.analyticsEvent.create({ data: { userId, eventName, metadata } });
};
