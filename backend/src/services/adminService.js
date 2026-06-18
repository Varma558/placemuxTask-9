import { prisma } from "../config/db.js";
import { AppError } from "../utils/errors.js";

// --- DASHBOARD AGGREGATIONS ---
export const getDashboardStats = async () => {
  const [
    totalUsers,
    totalStudents,
    totalCompanies,
    totalColleges,
    totalAssessments,
    totalSessions,
    sessionsData,
    activeUsers
  ] = await Promise.all([
    prisma.user.count({ where: { isDeleted: false } }),
    prisma.user.count({ where: { isDeleted: false, role: "STUDENT" } }),
    prisma.company.count(),
    prisma.college.count(),
    prisma.assessment.count(),
    prisma.assessmentSession.count(),
    prisma.assessmentSession.findMany({
      include: { score: true },
      orderBy: { startedAt: "desc" },
      take: 100 // Last 100 for recent pass rates
    }),
    prisma.userSession.count({ where: { isActive: true } })
  ]);

  const verifiedSessions = sessionsData.filter(s => s.score?.verified);
  const passRate = sessionsData.length ? (verifiedSessions.length / sessionsData.length) * 100 : 0;

  // Simple aggregation for chart activity
  // Group by day for the last 7 days
  const last7Days = Array.from({length: 7}, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  const activityChart = await Promise.all(last7Days.map(async (dateStr) => {
    const nextDate = new Date(dateStr);
    nextDate.setDate(nextDate.getDate() + 1);
    
    const count = await prisma.assessmentSession.count({
      where: {
        startedAt: {
          gte: new Date(dateStr),
          lt: nextDate
        }
      }
    });
    return { name: dateStr, count };
  }));

  return {
    kpis: {
      totalUsers,
      totalStudents,
      totalCompanies,
      totalColleges,
      totalAssessments,
      totalSessions,
      passRate: Math.round(passRate),
      activeUsers
    },
    activityChart
  };
};

// --- USER MANAGEMENT ---
export const listCompanies = async () => prisma.company.findMany({ select: { id: true, name: true } });
export const listColleges = async () => prisma.college.findMany({ select: { id: true, name: true } });
export const listUsers = async ({ page = 1, limit = 10, search = "", role = "ALL" }) => {
  const where = { isDeleted: false };
  if (role !== "ALL") where.role = role;
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { email: { contains: search } }
    ];
  }

  const [
    total,
    users,
    statTotalUsers,
    statStudents,
    statCompanyAdmins,
    statCollegeAdmins,
    statAdmins,
    statVerified,
    statSuspended,
    statActiveSessions
  ] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      skip: (page - 1) * limit,
      take: Number(limit),
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isVerified: true,
        createdAt: true,
        company: { select: { name: true } },
        college: { select: { name: true } }
      }
    }),
    prisma.user.count({ where: { isDeleted: false } }),
    prisma.user.count({ where: { isDeleted: false, role: "STUDENT" } }),
    prisma.user.count({ where: { isDeleted: false, role: "COMPANY_ADMIN" } }),
    prisma.user.count({ where: { isDeleted: false, role: "COLLEGE_ADMIN" } }),
    prisma.user.count({ where: { isDeleted: false, role: "ADMIN" } }),
    prisma.user.count({ where: { isDeleted: false, isVerified: true } }),
    prisma.user.count({ where: { isDeleted: false, isVerified: false } }),
    prisma.userSession.count({ where: { isActive: true, user: { isDeleted: false } } })
  ]);

  const stats = {
    totalUsers: statTotalUsers,
    students: statStudents,
    companyAdmins: statCompanyAdmins,
    collegeAdmins: statCollegeAdmins,
    admins: statAdmins,
    verified: statVerified,
    suspended: statSuspended,
    activeSessions: statActiveSessions
  };

  return {
    users,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / limit),
    stats
  };
};

export const listActiveSessions = async ({ page = 1, limit = 10, search = "" }) => {
  const where = { isActive: true, user: { isDeleted: false } };
  if (search) {
    where.user = {
      OR: [
        { name: { contains: search } },
        { email: { contains: search } }
      ]
    };
  }

  const [total, sessions] = await Promise.all([
    prisma.userSession.count({ where }),
    prisma.userSession.findMany({
      where,
      skip: (page - 1) * limit,
      take: Number(limit),
      orderBy: { lastActivityAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true, role: true } }
      }
    })
  ]);

  return {
    sessions,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / limit)
  };
};

export const updateUserStatus = async (adminId, userId, { isVerified }) => {
  const user = await prisma.user.findUnique({ where: { id: Number(userId) } });
  if (!user || user.isDeleted) throw new AppError("User not found", 404);
  
  const updated = await prisma.user.update({
    where: { id: Number(userId) },
    data: { isVerified },
    select: { id: true, name: true, isVerified: true }
  });

  const { logAudit } = await import("./auditService.js");
  await logAudit({
    userId: adminId,
    action: "UPDATE_USER_STATUS",
    target: `User: ${userId}`,
    metadata: { previousValue: user.isVerified, newValue: isVerified }
  });

  return updated;
};

// --- SYSTEM SETTINGS ---
export const getSettings = async () => {
  const configs = await prisma.systemConfig.findMany();
  // Convert array to key-value pairs
  return configs.reduce((acc, config) => {
    try {
      acc[config.key] = JSON.parse(config.value);
    } catch {
      acc[config.key] = config.value;
    }
    return acc;
  }, {});
};

export const updateSettings = async (settingsObject) => {
  const transactions = Object.entries(settingsObject).map(([key, value]) => {
    const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
    return prisma.systemConfig.upsert({
      where: { key },
      update: { value: stringValue },
      create: { key, value: stringValue }
    });
  });

  await prisma.$transaction(transactions);
  return getSettings();
};

// --- ASSESSMENT MANAGEMENT ---
export const listAssessments = async ({ page = 1, limit = 10, search = "" }) => {
  const where = search ? { title: { contains: search } } : {};
  const [total, assessments] = await Promise.all([
    prisma.assessment.count({ where }),
    prisma.assessment.findMany({
      where,
      skip: (page - 1) * limit,
      take: Number(limit),
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { questions: true, sessions: true } }
      }
    })
  ]);

  // Aggregate Insights for each assessment
  const detailedAssessments = await Promise.all(assessments.map(async (a) => {
    const sessions = await prisma.assessmentSession.findMany({
      where: { assessmentId: a.id },
      include: { score: true }
    });
    
    let totalScore = 0;
    let passCount = 0;
    let completedCount = 0;

    sessions.forEach(s => {
      if (s.status === "COMPLETED" && s.score) {
        completedCount++;
        totalScore += s.score.score;
        if (s.score.passed) passCount++;
      }
    });

    return {
      ...a,
      insights: {
        attempts: sessions.length,
        completionRate: sessions.length ? Math.round((completedCount / sessions.length) * 100) : 0,
        averageScore: completedCount ? Math.round(totalScore / completedCount) : 0,
        passRate: completedCount ? Math.round((passCount / completedCount) * 100) : 0
      }
    };
  }));

  return { assessments: detailedAssessments, total, page: Number(page), totalPages: Math.ceil(total / limit) };
};

export const createAssessment = async (data) => {
  return prisma.assessment.create({ data });
};

export const updateAssessment = async (id, data) => {
  return prisma.assessment.update({ where: { id: Number(id) }, data });
};

export const deleteAssessment = async (id) => {
  return prisma.assessment.delete({ where: { id: Number(id) } });
};

// --- QUESTION MANAGEMENT ---
export const listQuestions = async (assessmentId) => {
  return prisma.question.findMany({
    where: { assessmentId: Number(assessmentId) },
    orderBy: { createdAt: "asc" }
  });
};

export const createQuestion = async (assessmentId, data) => {
  return prisma.question.create({
    data: { ...data, assessmentId: Number(assessmentId) }
  });
};

export const updateQuestion = async (id, data) => {
  return prisma.question.update({ where: { id: Number(id) }, data });
};

export const deleteQuestion = async (id) => {
  return prisma.question.delete({ where: { id: Number(id) } });
};

// --- AUDIT LOGS ---
export const listAuditLogs = async ({ page = 1, limit = 10, search = "" }) => {
  const where = search ? {
    OR: [
      { action: { contains: search } },
      { target: { contains: search } }
    ]
  } : {};

  const [total, logs] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      where,
      skip: (page - 1) * limit,
      take: Number(limit),
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true, email: true } } }
    })
  ]);

  return { logs, total, page: Number(page), totalPages: Math.ceil(total / limit) };
};

// --- ACCESS REQUESTS ---
export const listAccessRequests = async ({ page = 1, limit = 10, status = "ALL", type = "ALL" }) => {
  const where = {};
  if (status !== "ALL") where.status = status;
  if (type !== "ALL") where.type = type;

  const [total, requests] = await Promise.all([
    prisma.accessRequest.count({ where }),
    prisma.accessRequest.findMany({
      where,
      skip: (page - 1) * limit,
      take: Number(limit),
      orderBy: { createdAt: "desc" }
    })
  ]);

  return { requests, total, page: Number(page), totalPages: Math.ceil(total / limit) };
};

export const getAccessRequest = async (id) => {
  const req = await prisma.accessRequest.findUnique({ where: { id: Number(id) } });
  if (!req) throw new AppError("Access request not found", 404);
  return req;
};

export const approveAccessRequest = async (adminId, requestId) => {
  const req = await prisma.accessRequest.findUnique({ where: { id: Number(requestId) } });
  if (!req) throw new AppError("Access request not found", 404);
  if (req.status !== "PENDING") throw new AppError("Request is already processed", 400);

  // Generate random password
  const crypto = await import("crypto");
  const bcrypt = await import("bcryptjs");
  const tempPassword = crypto.randomBytes(8).toString("hex");
  const hashedPassword = await bcrypt.default.hash(tempPassword, 10);

  let newEntityId = null;
  let newUserId = null;

  await prisma.$transaction(async (tx) => {
    // 1. Create Organization
    if (req.type === "COMPANY") {
      const company = await tx.company.create({
        data: { name: req.organizationName, website: req.website, verified: true }
      });
      newEntityId = company.id;
      
      const user = await tx.user.create({
        data: {
          name: req.representativeName,
          email: req.email,
          password: hashedPassword,
          mustChangePassword: true,
          role: "COMPANY_ADMIN",
          isVerified: true,
          companyId: company.id
        }
      });
      newUserId = user.id;
    } else if (req.type === "COLLEGE") {
      // For College, ensure unique code logic (derive from name roughly)
      const baseCode = req.organizationName.substring(0, 3).toUpperCase() + Math.floor(1000 + Math.random() * 9000);
      const college = await tx.college.create({
        data: { name: req.organizationName, code: baseCode }
      });
      newEntityId = college.id;

      const user = await tx.user.create({
        data: {
          name: req.representativeName,
          email: req.email,
          password: hashedPassword,
          mustChangePassword: true,
          role: "COLLEGE_ADMIN",
          isVerified: true,
          collegeId: college.id
        }
      });
      newUserId = user.id;
    }

    // 2. Mark Request Approved
    await tx.accessRequest.update({
      where: { id: req.id },
      data: { status: "APPROVED", reviewedById: adminId, reviewedAt: new Date() }
    });
  });

  // Attempt Email Dispatch outside transaction
  const { sendCredentialEmail } = await import("./emailService.js");
  const { logAudit } = await import("./auditService.js");
  
  let deliveryStatus = "PENDING";
  try {
    const assignedRole = req.type === "COMPANY" ? "COMPANY_ADMIN" : "COLLEGE_ADMIN";
    await sendCredentialEmail(req.email, req.representativeName, req.organizationName, assignedRole, tempPassword);
    deliveryStatus = "SENT";
  } catch (err) {
    console.error("Failed to send credential email:", err);
    deliveryStatus = "FAILED";
    await logAudit({
      userId: adminId,
      action: "CREDENTIALS_DISPATCH_FAILED",
      target: `AccessRequest: ${req.id}`,
      metadata: { error: err.message }
    });
  }

  // Update delivery status
  await prisma.accessRequest.update({
    where: { id: req.id },
    data: { credentialDeliveryStatus: deliveryStatus }
  });

  await logAudit({
    userId: adminId,
    action: "ORGANIZATION_APPROVED",
    target: `AccessRequest: ${req.id}`,
    metadata: { newUserId, newEntityId, emailStatus: deliveryStatus }
  });

  return { success: true, emailStatus: deliveryStatus };
};

export const rejectAccessRequest = async (adminId, requestId, reason) => {
  const req = await prisma.accessRequest.findUnique({ where: { id: Number(requestId) } });
  if (!req) throw new AppError("Access request not found", 404);
  if (req.status !== "PENDING") throw new AppError("Request is already processed", 400);

  const updated = await prisma.accessRequest.update({
    where: { id: req.id },
    data: { status: "REJECTED", rejectionReason: reason, reviewedById: adminId, reviewedAt: new Date() }
  });

  const { logAudit } = await import("./auditService.js");
  await logAudit({
    userId: adminId,
    action: "REJECT_ACCESS_REQUEST",
    target: `AccessRequest: ${req.id}`,
    metadata: { reason }
  });

  return updated;
};

export const resendCredentials = async (adminId, requestId) => {
  const req = await prisma.accessRequest.findUnique({ where: { id: Number(requestId) } });
  if (!req) throw new AppError("Access request not found", 404);
  if (req.status !== "APPROVED") throw new AppError("Request must be approved first", 400);

  const user = await prisma.user.findUnique({ where: { email: req.email } });
  if (!user) throw new AppError("Provisioned user not found", 404);

  // Generate new random password
  const crypto = await import("crypto");
  const bcrypt = await import("bcryptjs");
  const newTempPassword = crypto.randomBytes(8).toString("hex");
  const hashedPassword = await bcrypt.default.hash(newTempPassword, 10);

  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashedPassword, mustChangePassword: true }
  });

  const { sendCredentialEmail } = await import("./emailService.js");
  const { logAudit } = await import("./auditService.js");

  let deliveryStatus = "PENDING";
  try {
    const assignedRole = req.type === "COMPANY" ? "COMPANY_ADMIN" : "COLLEGE_ADMIN";
    await sendCredentialEmail(req.email, req.representativeName, req.organizationName, assignedRole, newTempPassword);
    deliveryStatus = "SENT";
  } catch (err) {
    console.error("Failed to resend credential email:", err);
    deliveryStatus = "FAILED";
    await logAudit({
      userId: adminId,
      action: "CREDENTIALS_DISPATCH_FAILED",
      target: `AccessRequest: ${req.id}`,
      metadata: { error: err.message, isResend: true }
    });
  }

  await prisma.accessRequest.update({
    where: { id: req.id },
    data: { credentialDeliveryStatus: deliveryStatus }
  });

  await logAudit({
    userId: adminId,
    action: "CREDENTIALS_RESENT",
    target: `AccessRequest: ${req.id}`,
    metadata: { emailStatus: deliveryStatus }
  });

  return { success: true, emailStatus: deliveryStatus };
};


// --- PROCTORING REVIEW ---
export const listProctoringSessions = async ({ page = 1, limit = 10 }) => {
  const where = {
    score: { is: { integrityVerdict: "REVIEW_REQUIRED" } }
  };

  const [total, sessions] = await Promise.all([
    prisma.assessmentSession.count({ where }),
    prisma.assessmentSession.findMany({
      where,
      skip: (page - 1) * limit,
      take: Number(limit),
      orderBy: { startedAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        assessment: { select: { title: true } },
        score: true,
        _count: { select: { proctoringEvents: true } },
        proctoringEvents: {
          orderBy: { timestamp: "asc" },
          take: 5 // preview timeline
        }
      }
    })
  ]);

  return { sessions, total, page: Number(page), totalPages: Math.ceil(total / limit) };
};

// --- USER CRUD ACTIONS ---
export const createUser = async (adminId, data) => {
  const { name, email, role, password, companyId, collegeId, sendEmail } = data;
  
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && !existing.isDeleted) throw new AppError("Email already exists", 400);

  const crypto = await import("crypto");
  const bcrypt = await import("bcryptjs");
  
  const tempPassword = password || crypto.randomBytes(8).toString("hex");
  const hashedPassword = await bcrypt.default.hash(tempPassword, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      role,
      password: hashedPassword,
      isVerified: true,
      mustChangePassword: true,
      companyId: companyId ? Number(companyId) : null,
      collegeId: collegeId ? Number(collegeId) : null,
    }
  });

  const { logAudit } = await import("./auditService.js");
  await logAudit({
    userId: adminId,
    action: "USER_CREATED",
    target: `User: ${user.id}`,
    metadata: { role, email }
  });

  if (sendEmail) {
    const { sendCredentialEmail } = await import("./emailService.js");
    try {
      await sendCredentialEmail(email, name, "PlaceMux", role, tempPassword);
    } catch (err) {
      console.error("Failed to send credentials", err);
    }
  }

  return { id: user.id, name: user.name, email: user.email, role: user.role };
};

export const updateUser = async (adminId, userId, data) => {
  const { name, email, role, isVerified } = data;

  if (email) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing && existing.id !== Number(userId) && !existing.isDeleted) {
      throw new AppError("Email already in use", 400);
    }
  }

  const user = await prisma.user.update({
    where: { id: Number(userId) },
    data: { name, email, role, isVerified },
    select: { id: true, name: true, email: true, role: true, isVerified: true }
  });

  const { logAudit } = await import("./auditService.js");
  await logAudit({
    userId: adminId,
    action: "USER_UPDATED",
    target: `User: ${user.id}`,
    metadata: { updatedFields: Object.keys(data) }
  });

  return user;
};

export const deleteUser = async (adminId, userId) => {
  const user = await prisma.user.findUnique({ where: { id: Number(userId) } });
  if (!user || user.isDeleted) throw new AppError("User not found", 404);

  if (user.id === Number(adminId)) {
    throw new AppError("Cannot delete your own account", 400);
  }
  if (user.email === "admin@placemux.com" && user.role === "ADMIN") {
    throw new AppError("Protected account cannot be deleted", 400);
  }

  await prisma.user.update({
    where: { id: Number(userId) },
    data: { isDeleted: true, deletedAt: new Date() }
  });

  const { logAudit } = await import("./auditService.js");
  await logAudit({
    userId: adminId,
    action: "USER_DELETED",
    target: `User: ${user.id}`
  });

  return { success: true };
};

export const resetUserPassword = async (adminId, userId) => {
  const user = await prisma.user.findUnique({ where: { id: Number(userId) } });
  if (!user || user.isDeleted) throw new AppError("User not found", 404);

  const crypto = await import("crypto");
  const bcrypt = await import("bcryptjs");
  
  const newTempPassword = crypto.randomBytes(8).toString("hex");
  const hashedPassword = await bcrypt.default.hash(newTempPassword, 10);

  await prisma.user.update({
    where: { id: Number(userId) },
    data: { password: hashedPassword, mustChangePassword: true }
  });

  const { logAudit } = await import("./auditService.js");
  await logAudit({
    userId: adminId,
    action: "USER_PASSWORD_RESET",
    target: `User: ${user.id}`
  });

  const { sendCredentialEmail } = await import("./emailService.js");
  try {
    await sendCredentialEmail(user.email, user.name, "PlaceMux", user.role, newTempPassword);
  } catch (err) {
    console.error("Failed to send reset credentials", err);
  }

  return { success: true };
};

