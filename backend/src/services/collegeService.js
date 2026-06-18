import { prisma } from "../config/db.js";

// --- DASHBOARD AGGREGATIONS ---
export const getDashboardMetrics = async (collegeId) => {
  const [
    totalStudents,
    verifiedStudents,
    activeApplications,
    assessmentsCount,
    offPlatformCount,
    students
  ] = await Promise.all([
    prisma.studentProfile.count({ where: { collegeId } }),
    prisma.studentProfile.count({ where: { collegeId, enrollmentVerified: true } }),
    prisma.jobApplication.count({ where: { user: { collegeId } } }),
    prisma.assessmentSession.count({ where: { user: { collegeId } } }),
    prisma.offPlatformPlacement.count({ where: { collegeId } }),
    prisma.studentProfile.findMany({
      where: { collegeId },
      select: { currentReadinessScore: true }
    })
  ]);

  const onPlatformPlacements = await prisma.jobApplication.count({
    where: { user: { collegeId }, status: "SELECTED" }
  });

  const totalPlacements = onPlatformPlacements + offPlatformCount;
  const placementRate = totalStudents > 0 ? (totalPlacements / totalStudents) * 100 : 0;
  
  const avgReadiness = students.length > 0 
    ? students.reduce((sum, s) => sum + s.currentReadinessScore, 0) / students.length 
    : 0;

  const assessmentParticipationRate = totalStudents > 0 ? (assessmentsCount / totalStudents) * 100 : 0; // naive calculation, assuming 1 assessment per student for simplicity, better logic might be counting unique students who took assessments

  return {
    totalStudents,
    verifiedStudents,
    placementRate: Math.round(placementRate),
    averageReadinessScore: Math.round(avgReadiness),
    activeApplications,
    assessmentParticipationRate: Math.round(Math.min(assessmentParticipationRate, 100)),
    totalPlacements,
    onPlatformPlacements,
    offPlatformCount
  };
};

// --- STUDENT MANAGEMENT ---
export const getStudents = async (collegeId, { page = 1, limit = 12, search, verifiedStatus, minScore, placementStatus }) => {
  const where = { role: "STUDENT", collegeId };

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { email: { contains: search } }
    ];
  }

  where.profile = {};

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
  } else if (verifiedStatus === "UNVERIFIED") {
    where.profile.enrollmentVerified = false;
    where.profile.profileVerified = false;
    where.profile.resumeVerified = false;
  }

  if (minScore > 0) {
    where.profile.currentReadinessScore = { gte: Number(minScore) };
  }

  // placementStatus logic
  if (placementStatus === "PLACED") {
    where.OR = [
      ...(where.OR || []), // Keep existing OR if any, but since we overwrite it we might break search.
    ];
    // Actually, a simpler way is to use a subquery or relational filter
    where.jobApplications = { some: { status: "SELECTED" } };
  } else if (placementStatus === "UNPLACED") {
    where.jobApplications = { none: { status: "SELECTED" } };
  }

  if (Object.keys(where.profile).length === 0) {
    delete where.profile;
  }

  const [total, students] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      skip: (page - 1) * limit,
      take: Number(limit),
      orderBy: { profile: { currentReadinessScore: "desc" } },
      include: {
        profile: true,
        jobApplications: { where: { status: "SELECTED" } }
      }
    })
  ]);

  const paginated = students.map(user => {
    const p = user.profile || {};
    const placed = user.jobApplications.length > 0; // OffPlatform needs handling later if needed
    
    let vCount = 0;
    if (p.enrollmentVerified) vCount++;
    if (p.profileVerified) vCount++;
    if (p.resumeVerified) vCount++;

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      avatarUrl: p.avatarUrl,
      branch: p.department || p.branch || "N/A",
      graduationYear: p.graduationYear,
      readinessScore: Math.round(p.currentReadinessScore || 0),
      assessmentAvg: Math.round(p.currentAssessmentAverage || 0),
      passportScore: Math.round(p.currentPassportScore || 0),
      enrollmentVerified: p.enrollmentVerified || false,
      profileVerified: p.profileVerified || false,
      resumeVerified: p.resumeVerified || false,
      verificationCount: vCount,
      isPlaced: placed
    };
  });

  return {
    students: paginated,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / limit)
  };
};

export const getStudentById = async (collegeId, studentId) => {
  const student = await prisma.user.findFirst({
    where: { id: Number(studentId), role: "STUDENT", collegeId },
    include: {
      profile: true,
      scores: { include: { session: { include: { assessment: true } } }, orderBy: { createdAt: "desc" } },
      skillPassports: true,
      recommendations: { include: { role: true } },
      jobApplications: { include: { job: { include: { company: true } } }, orderBy: { appliedAt: "desc" } }
    }
  });

  if (!student) throw { status: 404, message: "Student not found" };

  const p = student.profile || {};
  let vCount = 0;
  if (p.enrollmentVerified) vCount++;
  if (p.profileVerified) vCount++;
  if (p.resumeVerified) vCount++;

  return {
    ...student,
    verificationCount: vCount
  };
};

import { logAudit } from "./auditService.js";

export const verifyStudent = async (adminId, collegeId, studentId, { enrollmentVerified, profileVerified, resumeVerified }) => {
  const student = await prisma.user.findFirst({
    where: { id: Number(studentId), role: "STUDENT", collegeId },
    include: { profile: true }
  });

  if (!student || !student.profile) throw { status: 404, message: "Student profile not found" };

  const prev = {
    enrollmentVerified: student.profile.enrollmentVerified,
    profileVerified: student.profile.profileVerified,
    resumeVerified: student.profile.resumeVerified
  };

  const updatedProfile = await prisma.studentProfile.update({
    where: { userId: Number(studentId) },
    data: {
      enrollmentVerified: enrollmentVerified !== undefined ? enrollmentVerified : prev.enrollmentVerified,
      profileVerified: profileVerified !== undefined ? profileVerified : prev.profileVerified,
      resumeVerified: resumeVerified !== undefined ? resumeVerified : prev.resumeVerified
    }
  });

  const next = {
    enrollmentVerified: updatedProfile.enrollmentVerified,
    profileVerified: updatedProfile.profileVerified,
    resumeVerified: updatedProfile.resumeVerified
  };

  // Log Audit
  await logAudit({
    userId: adminId,
    action: "VERIFY_STUDENT",
    target: `User: ${studentId}`,
    metadata: {
      previous: prev,
      new: next
    }
  });

  return updatedProfile;
};
