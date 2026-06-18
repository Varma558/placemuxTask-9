import { prisma } from "../config/db.js";
import { AppError } from "../utils/errors.js";

// --- DASHBOARD ---
export const getDashboardMetrics = async (companyId) => {
  const [jobs, applications] = await Promise.all([
    prisma.job.findMany({
      where: { companyId }
    }),
    prisma.jobApplication.findMany({
      where: { job: { companyId } },
      include: {
        job: { select: { title: true } },
        user: { select: { name: true, email: true } }
      },
      orderBy: { appliedAt: "desc" }
    })
  ]);

  const activeJobs = jobs.filter(j => j.status === "OPEN").length;
  const draftJobs = jobs.filter(j => j.status === "DRAFT").length;
  const pausedJobs = jobs.filter(j => j.status === "PAUSED").length;
  const closedJobs = jobs.filter(j => j.status === "CLOSED").length;

  const appStats = {
    APPLIED: 0,
    REVIEWED: 0,
    SHORTLISTED: 0,
    INTERVIEWING: 0,
    SELECTED: 0,
    REJECTED: 0
  };

  applications.forEach(app => {
    if (appStats[app.status] !== undefined) {
      appStats[app.status]++;
    }
  });

  // Funnel data
  const funnel = [
    { name: "Applied", value: applications.length },
    { name: "Reviewed", value: appStats.REVIEWED + appStats.SHORTLISTED + appStats.INTERVIEWING + appStats.SELECTED + appStats.REJECTED },
    { name: "Shortlisted", value: appStats.SHORTLISTED + appStats.INTERVIEWING + appStats.SELECTED },
    { name: "Interviewing", value: appStats.INTERVIEWING + appStats.SELECTED },
    { name: "Selected", value: appStats.SELECTED }
  ];

  return {
    metrics: {
      activeJobs, draftJobs, pausedJobs, closedJobs,
      totalApplications: applications.length,
      ...appStats
    },
    funnel,
    recentApplications: applications.slice(0, 10),
    recentJobs: jobs.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)).slice(0, 5)
  };
};

// --- JOBS ---
export const listJobs = async (companyId, { page = 1, limit = 10, search = "", status = "" }) => {
  const where = { companyId };
  if (status && status !== "ALL") where.status = status;
  if (search) where.title = { contains: search };

  const [total, jobs] = await Promise.all([
    prisma.job.count({ where }),
    prisma.job.findMany({
      where,
      skip: (page - 1) * limit,
      take: Number(limit),
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { applications: true } }
      }
    })
  ]);

  return {
    jobs,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / limit)
  };
};

export const getJobById = async (companyId, jobId) => {
  const job = await prisma.job.findFirst({
    where: { id: Number(jobId), companyId }
  });
  if (!job) throw new AppError("Job not found", 404);
  return job;
};

export const createJob = async (companyId, userId, data) => {
  const job = await prisma.job.create({
    data: {
      ...data,
      companyId
    }
  });

  const { logAudit } = await import("./auditService.js");
  await logAudit({
    userId,
    action: "CREATE_JOB",
    target: `Job: ${job.id}`,
    metadata: { title: data.title }
  });

  return job;
};

export const updateJob = async (companyId, userId, jobId, data) => {
  // Ensure job belongs to company
  await getJobById(companyId, jobId);
  
  const updated = await prisma.job.update({
    where: { id: Number(jobId) },
    data
  });

  const { logAudit } = await import("./auditService.js");
  await logAudit({
    userId,
    action: "UPDATE_JOB",
    target: `Job: ${jobId}`,
    metadata: { fields: Object.keys(data) }
  });

  return updated;
};

export const deleteJob = async (companyId, userId, jobId) => {
  await getJobById(companyId, jobId);
  
  const deleted = await prisma.job.delete({ where: { id: Number(jobId) } });

  const { logAudit } = await import("./auditService.js");
  await logAudit({
    userId,
    action: "DELETE_JOB",
    target: `Job: ${jobId}`
  });

  return deleted;
};

export const updateJobStatus = async (companyId, userId, jobId, status) => {
  await getJobById(companyId, jobId);
  const updated = await prisma.job.update({
    where: { id: Number(jobId) },
    data: { status }
  });

  const { logAudit } = await import("./auditService.js");
  await logAudit({
    userId,
    action: "UPDATE_JOB_STATUS",
    target: `Job: ${jobId}`,
    metadata: { status }
  });

  return updated;
};

// --- CANDIDATE DISCOVERY ---
export const listCandidates = async (companyId, { page = 1, limit = 10, search = "", skills = "", college = "", minScore = 0, verifiedStatus }) => {
  const where = { role: "STUDENT", isVerified: true };
  
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { email: { contains: search } }
    ];
  }

  // Profile-level filters
  where.profile = {};

  if (college) {
    where.profile.college = { contains: college };
  }

  if (minScore > 0) {
    where.profile.currentReadinessScore = { gte: Number(minScore) };
  }

  if (skills) {
    // Note: Prisma JSON filtering in MySQL is limited. We'll use string contains on the JSON payload for simple search.
    // In production, this should ideally be a separate relation table for skills.
    const requiredSkills = skills.split(",").map(s => s.trim());
    // For each required skill, the JSON string must contain it
    where.AND = requiredSkills.map(skill => ({
      profile: {
        skills: { string_contains: skill }
      }
    }));
  }

  // Recruiter "Verified Students Only" feature
  if (verifiedStatus === "FULLY_VERIFIED") {
    where.profile.enrollmentVerified = true;
    where.profile.profileVerified = true;
    where.profile.resumeVerified = true;
  } else if (verifiedStatus === "PARTIALLY_VERIFIED") {
    where.profile.OR = [
      { enrollmentVerified: true, profileVerified: false, resumeVerified: false },
      { enrollmentVerified: false, profileVerified: true, resumeVerified: false },
      { enrollmentVerified: false, profileVerified: false, resumeVerified: true },
      { enrollmentVerified: true, profileVerified: true, resumeVerified: false },
      { enrollmentVerified: true, profileVerified: false, resumeVerified: true },
      { enrollmentVerified: false, profileVerified: true, resumeVerified: true }
    ];
  }

  // If no profile filters were added, remove the empty object
  if (Object.keys(where.profile).length === 0) {
    delete where.profile;
  }

  const [total, candidates] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      skip: (page - 1) * limit,
      take: Number(limit),
      orderBy: { profile: { currentReadinessScore: "desc" } },
      include: {
        profile: { include: { collegeEntity: true } },
        _count: { select: { jobApplications: { where: { job: { companyId } } } } }
      }
    })
  ]);

  const paginated = candidates.map(user => {
    let vCount = 0;
    if (user.profile?.enrollmentVerified) vCount++;
    if (user.profile?.profileVerified) vCount++;
    if (user.profile?.resumeVerified) vCount++;

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      avatarUrl: user.profile?.avatarUrl,
      college: user.profile?.college || user.profile?.collegeEntity?.name,
      graduationYear: user.profile?.graduationYear,
      skills: user.profile?.skills || [],
      resumeUrl: user.profile?.resumeUrl,
      isVerified: user.isVerified,
      jobReadinessScore: Math.round(user.profile?.currentReadinessScore || 0),
      passportScore: Math.round(user.profile?.currentPassportScore || 0),
      assessmentAvg: Math.round(user.profile?.currentAssessmentAverage || 0),
      applicationsCount: user._count.jobApplications,
      verificationCount: vCount
    };
  });

  return {
    candidates: paginated,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / limit)
  };
};

export const getCandidateProfile = async (companyId, userId) => {
  const candidate = await prisma.user.findFirst({
    where: { id: Number(userId), role: "STUDENT" },
    include: {
      profile: { include: { collegeEntity: true } },
      scores: { include: { session: { include: { assessment: true } } }, orderBy: { createdAt: "desc" } },
      skillPassports: true,
      recommendations: { include: { role: true } },
      jobApplications: { 
        where: { job: { companyId } },
        include: { job: true },
        orderBy: { appliedAt: "desc" }
      }
    }
  });

  if (!candidate) throw new AppError("Candidate not found", 404);

  const assessmentAvg = candidate.scores.length ? candidate.scores.reduce((sum, s) => sum + s.percentage, 0) / candidate.scores.length : 0;
  const passportAvg = candidate.skillPassports.length ? candidate.skillPassports.reduce((sum, s) => sum + s.score, 0) / candidate.skillPassports.length : 0;
  const jobReadinessScore = Math.round((assessmentAvg * 0.6) + (passportAvg * 0.4));

  return {
    ...candidate,
    jobReadinessScore,
    passportScore: Math.round(passportAvg),
    assessmentAvg: Math.round(assessmentAvg)
  };
};

// --- APPLICATIONS ---
export const updateApplicationStatus = async (companyId, userId, applicationId, status) => {
  const application = await prisma.jobApplication.findUnique({
    where: { id: Number(applicationId) },
    include: { job: true }
  });

  if (!application || application.job.companyId !== companyId) {
    throw new AppError("Application not found or unauthorized", 404);
  }

  const updated = await prisma.jobApplication.update({
    where: { id: Number(applicationId) },
    data: { status }
  });

  const { logAudit } = await import("./auditService.js");
  await logAudit({
    userId,
    action: "UPDATE_APPLICATION_STATUS",
    target: `Application: ${applicationId}`,
    metadata: { status, jobId: application.jobId }
  });

  return updated;
};
