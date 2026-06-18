import { prisma } from "../config/db.js";

// Keep a simple memory buffer to prevent DB overload on every request
const sessionUpdates = new Map();

// Run background flush every 30 seconds
setInterval(async () => {
  if (sessionUpdates.size === 0) return;
  
  const updates = Array.from(sessionUpdates.entries());
  sessionUpdates.clear();

  try {
    const transactions = updates.map(([userId, lastActivityAt]) => {
      // Find the most recent active session for this user
      return prisma.userSession.findFirst({
        where: { userId, isActive: true },
        orderBy: { loginAt: "desc" }
      }).then(session => {
        if (session) {
          return prisma.userSession.update({
            where: { id: session.id },
            data: { lastActivityAt }
          });
        }
      });
    });
    
    await Promise.all(transactions);
  } catch (error) {
    console.error("Failed to batch update UserSessions:", error);
  }
}, 30000);

export const sessionTracker = (req, res, next) => {
  if (req.user && req.user.id) {
    sessionUpdates.set(req.user.id, new Date());
  }
  next();
};
