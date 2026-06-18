import { prisma } from "../config/db.js";

/**
 * Creates an audit log entry.
 * 
 * @param {Object} params
 * @param {number} params.userId - The ID of the user performing the action (Admin, Recruiter, College Admin)
 * @param {string} params.action - The action being performed (e.g., 'UPDATE_ROLE', 'VERIFY_STUDENT')
 * @param {string} [params.target] - The target of the action (e.g., 'User: 123', 'Job: 456')
 * @param {Object} [params.metadata] - Additional details (e.g., previous value, new value, reason)
 */
export const logAudit = async ({ userId, action, target, metadata = {} }) => {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        target,
        metadata
      }
    });
  } catch (error) {
    console.error("Failed to create audit log:", error);
    // We intentionally don't throw to prevent audit logging failures from crashing business logic
  }
};
