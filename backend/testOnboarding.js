import { PrismaClient } from '@prisma/client';
import axios from 'axios';
import { signAccessToken } from './src/utils/tokens.js';

const prisma = new PrismaClient();
const API_URL = 'http://localhost:5000/api';

async function verifyOnboarding() {
  const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
  const adminToken = signAccessToken(admin);
  const adminCookie = `placemux_access_token=${adminToken}; HttpOnly; Path=/; SameSite=Strict`;
  
  const adminClient = axios.create({
    headers: { Cookie: adminCookie },
    validateStatus: () => true
  });
  
  const publicClient = axios.create({ validateStatus: () => true });

  const report = {
    studentRegistration: false,
    companySubmission: false,
    collegeSubmission: false,
    adminApproval: false,
    adminRejection: false,
    rbacProtection: false,
    auditLogs: false,
  };

  try {
    console.log("Testing RBAC...");
    const rbacRes = await publicClient.get(`${API_URL}/admin/access-requests`);
    if (rbacRes.status === 401) report.rbacProtection = true;

    console.log("Testing Company Submission...");
    const companyRes = await publicClient.post(`${API_URL}/access-request/company`, {
      organizationName: "Test Company Inc",
      representativeName: "Test Rep",
      email: "testcompany@example.com"
    });
    if (companyRes.status === 201) report.companySubmission = true;
    const companyReqId = companyRes.data.data.id;

    console.log("Testing College Submission...");
    const collegeRes = await publicClient.post(`${API_URL}/access-request/college`, {
      organizationName: "Test College Univ",
      representativeName: "Test Admin",
      email: "testcollege@example.com"
    });
    if (collegeRes.status === 201) report.collegeSubmission = true;
    const collegeReqId = collegeRes.data.data.id;

    console.log("Testing Admin Approval (Company)...");
    const approveRes = await adminClient.post(`${API_URL}/admin/access-requests/${companyReqId}/approve`);
    if (approveRes.status === 200 && approveRes.data.data.tempPassword) {
      report.adminApproval = true;
      // Verify account creation
      const newUser = await prisma.user.findUnique({ where: { email: "testcompany@example.com" }});
      const newCompany = await prisma.company.findFirst({ where: { name: "Test Company Inc" }});
      if (newUser && newCompany) {
        report.companyAccountCreation = true;
      }
    } else {
      console.log("Approval failed:", approveRes.status, approveRes.data);
    }

    console.log("Testing Admin Rejection (College)...");
    const rejectRes = await adminClient.post(`${API_URL}/admin/access-requests/${collegeReqId}/reject`, { reason: "Fake college" });
    if (rejectRes.status === 200) {
      report.adminRejection = true;
      const rejectedReq = await prisma.accessRequest.findUnique({ where: { id: collegeReqId }});
      if (rejectedReq.status === "REJECTED") report.collegeAccountCreation = "Did not create (expected)";
    } else {
      console.log("Rejection failed:", rejectRes.status, rejectRes.data);
    }

    console.log("Testing Audit Logs...");
    const auditLogs = await prisma.auditLog.findMany({
      where: { target: { startsWith: "AccessRequest" } }
    });
    if (auditLogs.length >= 2) report.auditLogs = true;

  } catch (err) {
    console.error(err);
  } finally {
    // Cleanup
    await prisma.accessRequest.deleteMany({
      where: { email: { in: ["testcompany@example.com", "testcollege@example.com"] } }
    });
    await prisma.user.deleteMany({
      where: { email: { in: ["testcompany@example.com", "testcollege@example.com"] } }
    });
    await prisma.company.deleteMany({
      where: { name: "Test Company Inc" }
    });
    await prisma.college.deleteMany({
      where: { name: "Test College Univ" }
    });
    await prisma.$disconnect();
  }

  console.log(JSON.stringify(report, null, 2));
}

verifyOnboarding();
