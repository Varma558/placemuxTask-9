import { PrismaClient } from '@prisma/client';
import axios from 'axios';
import { signAccessToken } from './src/utils/tokens.js';

const prisma = new PrismaClient();
const API_URL = 'http://localhost:5000/api';

async function validate() {
  const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
  const student = await prisma.user.findFirst({ where: { role: 'STUDENT' } });
  
  const adminToken = signAccessToken(admin);
  const studentToken = signAccessToken(student);
  
  const adminClient = axios.create({ headers: { Cookie: `placemux_access_token=${adminToken};` }, validateStatus: () => true });
  const studentClient = axios.create({ headers: { Cookie: `placemux_access_token=${studentToken};` }, validateStatus: () => true });
  const publicClient = axios.create({ validateStatus: () => true });

  const report = {};

  try {
    // --- PHASE 8: SECURITY TESTING (RBAC) ---
    console.log("-> Running Phase 8: Security Testing...");
    const rbacRes = await studentClient.get(`${API_URL}/admin/access-requests`);
    report.phase8_StudentToAdmin = rbacRes.status === 403 || rbacRes.status === 401; // Should be blocked

    // --- PHASE 3 & 4: REQUEST SUBMISSION ---
    console.log("-> Running Phase 3 & 4: Organization Requests...");
    const coReq = await publicClient.post(`${API_URL}/access-request/company`, {
      organizationName: "QA Company Inc", representativeName: "QA Rep", email: "qa.company@example.com"
    });
    const clReq = await publicClient.post(`${API_URL}/access-request/college`, {
      organizationName: "QA College Univ", representativeName: "QA Admin", email: "qa.college@example.com"
    });
    
    report.phase3_companyRequestCreated = coReq.status === 201;
    report.phase4_collegeRequestCreated = clReq.status === 201;

    // --- PHASE 9: DUPLICATE PROTECTION ---
    console.log("-> Running Phase 9: Duplicate Protection...");
    const dupReq = await publicClient.post(`${API_URL}/access-request/company`, {
      organizationName: "QA Company Inc", representativeName: "QA Rep", email: "qa.company@example.com"
    });
    report.phase9_duplicatePrevented = dupReq.status === 400;

    // Check DB that NO entities were created yet
    const preApprovalCompany = await prisma.company.findFirst({ where: { name: "QA Company Inc" } });
    const preApprovalUser = await prisma.user.findUnique({ where: { email: "qa.company@example.com" } });
    report.phase3_noEarlyProvisioning = !preApprovalCompany && !preApprovalUser;

    const coId = coReq.data.data.id;
    const clId = clReq.data.data.id;

    // --- PHASE 5: ADMIN APPROVAL ---
    console.log("-> Running Phase 5: Admin Approval...");
    const approveCo = await adminClient.post(`${API_URL}/admin/access-requests/${coId}/approve`);
    report.phase5_companyApprovalSuccess = approveCo.status === 200 && !!approveCo.data.data.tempPassword;

    // Validate provisioning
    const postApprovalCompany = await prisma.company.findFirst({ where: { name: "QA Company Inc" } });
    const postApprovalUser = await prisma.user.findUnique({ where: { email: "qa.company@example.com" } });
    report.phase5_provisioningVerified = !!postApprovalCompany && postApprovalUser?.role === 'COMPANY_ADMIN';

    // --- TEST A: LIFECYCLE EDGE CASES ---
    console.log("-> Running Test A: Lifecycle Edge Cases...");
    
    // 1. Approve same request twice
    const approveTwice = await adminClient.post(`${API_URL}/admin/access-requests/${coId}/approve`);
    report.testA_doubleApproveBlocked = approveTwice.status !== 200; // Should throw 400

    // 2. Reject an already approved request
    const rejectApproved = await adminClient.post(`${API_URL}/admin/access-requests/${coId}/reject`, { reason: "test" });
    report.testA_rejectApprovedBlocked = rejectApproved.status !== 200; // Should throw 400

    // --- PHASE 6: ADMIN REJECTION ---
    console.log("-> Running Phase 6: Admin Rejection...");
    const rejectCl = await adminClient.post(`${API_URL}/admin/access-requests/${clId}/reject`, { reason: "QA Rejection" });
    report.phase6_collegeRejectionSuccess = rejectCl.status === 200;
    
    const postRejectionCollege = await prisma.college.findFirst({ where: { name: "QA College Univ" } });
    const postRejectionUser = await prisma.user.findUnique({ where: { email: "qa.college@example.com" } });
    report.phase6_noProvisioningOnReject = !postRejectionCollege && !postRejectionUser;

    // 3. Approve an already rejected request
    const approveRejected = await adminClient.post(`${API_URL}/admin/access-requests/${clId}/approve`);
    report.testA_approveRejectedBlocked = approveRejected.status !== 200; // Should throw 400

    // --- PHASE 11 & PHASE 1: DATA INTEGRITY ---
    console.log("-> Running Phase 1/11: Data Integrity & Audit Logs...");
    const auditLogs = await prisma.auditLog.findMany({ where: { target: { startsWith: "AccessRequest" } }, orderBy: { createdAt: 'desc' }, take: 5 });
    report.phase11_auditLogsCreated = auditLogs.length >= 2;
    
    const requestStatusCheck = await prisma.accessRequest.findUnique({ where: { id: coId }});
    report.phase11_requestStatusValid = requestStatusCheck.status === 'APPROVED' && requestStatusCheck.reviewedById === admin.id;

  } catch (err) {
    console.error(err);
  } finally {
    // Cleanup QA Data
    await prisma.accessRequest.deleteMany({ where: { email: { in: ["qa.company@example.com", "qa.college@example.com"] } } });
    await prisma.user.deleteMany({ where: { email: { in: ["qa.company@example.com", "qa.college@example.com"] } } });
    await prisma.company.deleteMany({ where: { name: "QA Company Inc" } });
    await prisma.college.deleteMany({ where: { name: "QA College Univ" } });
    await prisma.$disconnect();
  }

  console.log("\n=== VALIDATION REPORT ===");
  console.log(JSON.stringify(report, null, 2));
}

validate();
