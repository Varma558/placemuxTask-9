import { PrismaClient } from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();
const API_URL = 'http://localhost:5000/api';

async function verify() {
  try {
    console.log("--- PHASE 4C VERIFICATION ---");

    const admin = await prisma.user.findFirst({ where: { role: 'COLLEGE_ADMIN' } });
    if (!admin) {
      console.log("No college admin found.");
      return;
    }

    // Login as College Admin
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      email: admin.email,
      password: "password123"
    });
    const cookies = loginRes.headers['set-cookie'].map(c => c.split(';')[0]).join('; ');
    const api = axios.create({ headers: { Cookie: cookies } });

    // 1. Create Off-Platform Placement
    console.log("\n1. Testing Off-Platform Placement Creation...");
    const student = await prisma.user.findFirst({ where: { role: 'STUDENT', collegeId: admin.collegeId } });
    if (!student) {
      console.log("No student found to place.");
      return;
    }

    const newPlacement = await api.post(`${API_URL}/college/placements/off-platform`, {
      userId: student.id,
      companyName: "Acme Corp",
      jobRole: "Senior Developer",
      salaryPackage: 250000,
      placementSource: "Referral"
    });
    
    const placementId = newPlacement.data.data.placement.id;
    console.log(`✅ Placement created: ID ${placementId}`);

    // 2. Check AuditLog
    console.log("\n2. Checking AuditLog for Creation...");
    const audit = await prisma.auditLog.findFirst({
      where: { userId: admin.id, action: "CREATE_OFF_PLATFORM_PLACEMENT" },
      orderBy: { createdAt: 'desc' }
    });
    if (audit) {
      console.log(`✅ AuditLog found: ${audit.action} for ${audit.target}`);
    } else {
      console.log(`❌ AuditLog not found`);
    }

    // 3. Fetch Placements
    console.log("\n3. Fetching Placements...");
    const placements = await api.get(`${API_URL}/college/placements`);
    const pList = placements.data.data.placements;
    console.log(`✅ Fetched ${pList.length} placements.`);
    const found = pList.find(p => p.originalId === placementId);
    if (found && found.salaryPackage === 250000) {
      console.log(`✅ Placement correctly listed with salary: ${found.salaryPackage}`);
    } else {
      console.log(`❌ Placement missing or salary wrong`);
    }

    // 4. Fetch Analytics Overview
    console.log("\n4. Fetching Analytics Overview...");
    const overview = await api.get(`${API_URL}/college/analytics/overview`);
    console.log(`✅ Overview retrieved. Total Placements: ${overview.data.data.placementMetrics.totalPlacements}`);
    console.log(`✅ Department Metrics keys: ${overview.data.data.departmentMetrics.map(d => d.department).join(', ')}`);

    // 5. Fetch Assessment Monitoring
    console.log("\n5. Fetching Assessment Monitoring...");
    const assessments = await api.get(`${API_URL}/college/analytics/assessments`);
    console.log(`✅ Assessment Data retrieved. Average Score: ${assessments.data.data.averageScore}`);

    // 6. Fetch Recruiter Activity
    console.log("\n6. Fetching Recruiter Activity...");
    const activity = await api.get(`${API_URL}/college/analytics/recruiter-activity`);
    console.log(`✅ Recruiter Activity retrieved. Companies tracked: ${activity.data.data.activity.length}`);

    // 7. Clean up (Delete Placement)
    console.log("\n7. Deleting Placement...");
    await api.delete(`${API_URL}/college/placements/off-platform/${placementId}`);
    console.log(`✅ Placement ${placementId} deleted.`);

    const deleteAudit = await prisma.auditLog.findFirst({
      where: { userId: admin.id, action: "DELETE_OFF_PLATFORM_PLACEMENT" },
      orderBy: { createdAt: 'desc' }
    });
    if (deleteAudit) {
      console.log(`✅ Deletion AuditLog found: ${deleteAudit.action}`);
    } else {
      console.log(`❌ Deletion AuditLog not found`);
    }

    console.log("\nPhase 4C Verification Complete!");
    
  } catch (err) {
    console.error("Verification failed:", err.response?.data || err.message);
  } finally {
    await prisma.$disconnect();
  }
}

verify();
