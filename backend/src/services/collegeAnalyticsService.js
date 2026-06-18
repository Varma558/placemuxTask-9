import { PrismaClient } from "@prisma/client";
import { logAudit } from "./auditService.js";

const prisma = new PrismaClient();

class CollegeAnalyticsService {
  // ==========================================
  // PLACEMENT TRACKING
  // ==========================================

  async getPlacements(collegeId) {
    // 1. On-Platform Placements (JobApplications with status SELECTED)
    const onPlatformApps = await prisma.jobApplication.findMany({
      where: {
        status: "SELECTED",
        user: { collegeId }
      },
      include: {
        user: { include: { profile: true } },
        job: { include: { company: true } }
      },
      orderBy: { updatedAt: 'desc' }
    });

    const onPlatform = onPlatformApps.map(app => ({
      id: `on_${app.id}`,
      type: "ON_PLATFORM",
      studentId: app.userId,
      studentName: app.user.name,
      department: app.user.profile?.branch || "Unknown",
      graduationYear: app.user.profile?.graduationYear || null,
      companyName: app.job.company.name,
      jobRole: app.job.title,
      salaryPackage: app.job.salaryPackage || app.job.packageMax || null,
      placementSource: "PlaceMux",
      date: app.updatedAt
    }));

    // 2. Off-Platform Placements
    const offPlatformRecords = await prisma.offPlatformPlacement.findMany({
      where: { collegeId },
      include: { user: { include: { profile: true } } },
      orderBy: { createdAt: 'desc' }
    });

    const offPlatform = offPlatformRecords.map(op => ({
      id: `off_${op.id}`,
      originalId: op.id,
      type: "OFF_PLATFORM",
      studentId: op.userId,
      studentName: op.user.name,
      department: op.user.profile?.branch || "Unknown",
      graduationYear: op.user.profile?.graduationYear || null,
      companyName: op.companyName,
      jobRole: op.jobRole,
      salaryPackage: op.salaryPackage || null,
      placementSource: op.placementSource,
      date: op.joiningDate || op.createdAt
    }));

    // Merge and sort
    const allPlacements = [...onPlatform, ...offPlatform].sort((a, b) => new Date(b.date) - new Date(a.date));

    return allPlacements;
  }

  async createOffPlatformPlacement(adminId, collegeId, data) {
    const placement = await prisma.offPlatformPlacement.create({
      data: {
        userId: data.userId,
        collegeId,
        companyName: data.companyName,
        jobRole: data.jobRole,
        salaryPackage: data.salaryPackage ? parseFloat(data.salaryPackage) : null,
        joiningDate: data.joiningDate ? new Date(data.joiningDate) : null,
        placementSource: data.placementSource || "Unknown"
      }
    });

    await logAudit({
      userId: adminId,
      action: "CREATE_OFF_PLATFORM_PLACEMENT",
      target: `User: ${data.userId}`,
      metadata: { placementId: placement.id, companyName: placement.companyName }
    });

    return placement;
  }

  async deleteOffPlatformPlacement(adminId, collegeId, placementId) {
    const placement = await prisma.offPlatformPlacement.findUnique({ where: { id: placementId } });
    if (!placement) throw new Error("Placement not found");
    if (placement.collegeId !== collegeId) throw new Error("Unauthorized");

    await prisma.offPlatformPlacement.delete({ where: { id: placementId } });

    await logAudit({
      userId: adminId,
      action: "DELETE_OFF_PLATFORM_PLACEMENT",
      target: `User: ${placement.userId}`,
      metadata: { placementId, companyName: placement.companyName }
    });

    return true;
  }

  // ==========================================
  // ANALYTICS OVERVIEW
  // ==========================================

  async getOverview(collegeId) {
    // Basic Counts
    const totalStudents = await prisma.user.count({ where: { role: 'STUDENT', collegeId } });
    
    // Placements
    const placements = await this.getPlacements(collegeId);
    const totalPlacements = placements.length;
    const onPlatformCount = placements.filter(p => p.type === "ON_PLATFORM").length;
    const offPlatformCount = placements.filter(p => p.type === "OFF_PLATFORM").length;
    
    const placementRate = totalStudents > 0 ? (totalPlacements / totalStudents) * 100 : 0;

    // Packages
    const packages = placements.map(p => p.salaryPackage).filter(Boolean);
    const highestPackage = packages.length > 0 ? Math.max(...packages) : 0;
    const averagePackage = packages.length > 0 ? packages.reduce((a, b) => a + b, 0) / packages.length : 0;

    // Readiness Buckets
    const profiles = await prisma.studentProfile.findMany({
      where: { user: { collegeId } },
      select: { currentReadinessScore: true, branch: true }
    });

    let excellent = 0, strong = 0, developing = 0, needsImprovement = 0;
    const departmentMap = {};

    profiles.forEach(p => {
      const score = p.currentReadinessScore || 0;
      if (score >= 85) excellent++;
      else if (score >= 70) strong++;
      else if (score >= 50) developing++;
      else needsImprovement++;

      const branch = p.branch || "Unknown";
      if (!departmentMap[branch]) {
        departmentMap[branch] = { count: 0, scoreSum: 0, placedCount: 0 };
      }
      departmentMap[branch].count++;
      departmentMap[branch].scoreSum += score;
    });

    // Department Placement Rates
    placements.forEach(p => {
      const branch = p.department;
      if (departmentMap[branch]) {
        departmentMap[branch].placedCount++;
      }
    });

    const departmentMetrics = Object.keys(departmentMap).map(branch => {
      const d = departmentMap[branch];
      return {
        department: branch,
        studentCount: d.count,
        averageReadiness: d.count > 0 ? d.scoreSum / d.count : 0,
        placementRate: d.count > 0 ? (d.placedCount / d.count) * 100 : 0
      };
    });

    return {
      placementMetrics: {
        totalPlacements,
        onPlatformCount,
        offPlatformCount,
        placementRate,
        averagePackage,
        highestPackage
      },
      readinessMetrics: {
        excellent,
        strong,
        developing,
        needsImprovement
      },
      departmentMetrics
    };
  }

  // ==========================================
  // ASSESSMENT MONITORING
  // ==========================================

  async getAssessmentMonitoring(collegeId) {
    const scores = await prisma.score.findMany({
      where: { user: { collegeId } },
      select: { percentage: true, integrityVerdict: true, userId: true, user: { select: { name: true } } }
    });

    const totalStudents = await prisma.user.count({ where: { role: 'STUDENT', collegeId } });

    const uniqueParticipants = new Set(scores.map(s => s.userId));
    const participationRate = totalStudents > 0 ? (uniqueParticipants.size / totalStudents) * 100 : 0;

    let passCount = 0;
    let scoreSum = 0;
    let integrityViolations = 0;

    scores.forEach(s => {
      if (s.percentage >= 60) passCount++;
      scoreSum += s.percentage;
      if (s.integrityVerdict === 'FLAGGED') integrityViolations++;
    });

    const averageScore = scores.length > 0 ? scoreSum / scores.length : 0;
    const passRate = scores.length > 0 ? (passCount / scores.length) * 100 : 0;

    // Top Performers
    const studentScoreMap = {};
    scores.forEach(s => {
      if (!studentScoreMap[s.userId]) {
        studentScoreMap[s.userId] = { name: s.user.name, sum: 0, count: 0 };
      }
      studentScoreMap[s.userId].sum += s.percentage;
      studentScoreMap[s.userId].count++;
    });

    const topPerformers = Object.values(studentScoreMap)
      .map(s => ({ name: s.name, average: s.sum / s.count }))
      .sort((a, b) => b.average - a.average)
      .slice(0, 10);

    return {
      participationRate,
      averageScore,
      passRate,
      integrityViolations,
      topPerformers
    };
  }

  // ==========================================
  // RECRUITER ACTIVITY
  // ==========================================

  async getRecruiterActivity(collegeId) {
    const applications = await prisma.jobApplication.findMany({
      where: { user: { collegeId } },
      include: {
        job: { select: { company: { select: { id: true, name: true } } } }
      }
    });

    const companyMap = {};

    applications.forEach(app => {
      const cId = app.job.company.id;
      const cName = app.job.company.name;
      
      if (!companyMap[cId]) {
        companyMap[cId] = { companyId: cId, companyName: cName, applications: 0, shortlisted: 0, interviewed: 0, selected: 0 };
      }

      companyMap[cId].applications++;
      if (['SHORTLISTED', 'INTERVIEWING', 'SELECTED'].includes(app.status)) companyMap[cId].shortlisted++;
      if (['INTERVIEWING', 'SELECTED'].includes(app.status)) companyMap[cId].interviewed++;
      if (app.status === 'SELECTED') companyMap[cId].selected++;
    });

    const activity = Object.values(companyMap)
      .map(c => ({
        ...c,
        shortlistRate: c.applications > 0 ? (c.shortlisted / c.applications) * 100 : 0,
        selectionRate: c.interviewed > 0 ? (c.selected / c.interviewed) * 100 : 0
      }))
      .sort((a, b) => b.applications - a.applications);

    return activity;
  }
}

export default new CollegeAnalyticsService();
