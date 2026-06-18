import { PrismaClient } from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();
const API_URL = 'http://localhost:5000/api';

// Create an Axios instance that parses cookies properly.
const makeClient = (cookie = null) => axios.create({
  headers: cookie ? { Cookie: cookie } : {},
  validateStatus: () => true
});

const getCookieStr = (res) => {
  const cookies = res.headers['set-cookie'];
  return cookies ? cookies.join('; ') : null;
};

async function testSecuritySprint() {
  const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
  // Ensure we have a valid login for admin
  // Since we don't have admin password, we can generate a token directly via authService, but for full E2E let's generate it directly
  const { signAccessToken } = await import('./src/utils/tokens.js');
  const adminToken = signAccessToken(admin);
  const adminClient = makeClient(`placemux_access_token=${adminToken};`);

  const report = {};

  try {
    // PREPARE MOCK DATA
    const req1 = await prisma.accessRequest.create({
      data: { type: 'COMPANY', status: 'PENDING', organizationName: 'SecTest1 Co', representativeName: 'Rep1', email: 'sec1@test.com' }
    });
    const req2 = await prisma.accessRequest.create({
      data: { type: 'COMPANY', status: 'PENDING', organizationName: 'SecTest2 Co', representativeName: 'Rep2', email: 'sec2@test.com' }
    });

    console.log("--- TEST 1: End-to-End Approval & Password Change Flow ---");
    const approveRes1 = await adminClient.post(`${API_URL}/admin/access-requests/${req1.id}/approve`);
    
    // TEST 5: Verify no tempPassword in API
    report.test5_noTempPasswordInApi = !approveRes1.data?.data?.tempPassword;
    console.log("Test 5 (No TempPassword in API):", report.test5_noTempPasswordInApi);

    // We must intercept the sent password. Since email is mocked/dev, we check DB for user
    const user1 = await prisma.user.findUnique({ where: { email: 'sec1@test.com' } });
    report.test1_mustChangePasswordFlag = user1.mustChangePassword === true;
    
    // Manually set password to 'knownPassword123' so we can login
    const bcrypt = await import("bcryptjs");
    await prisma.user.update({ where: { id: user1.id }, data: { password: await bcrypt.default.hash("knownPassword123", 10) } });

    // Login as User1
    const publicClient = makeClient();
    const loginRes1 = await publicClient.post(`${API_URL}/auth/login`, { email: 'sec1@test.com', password: 'knownPassword123' });
    const user1Cookies = getCookieStr(loginRes1);
    const user1Client = makeClient(user1Cookies);

    console.log("--- TEST 3: Route Protection ---");
    const dashAttempt = await user1Client.get(`${API_URL}/company/dashboard`);
    report.test3_routeProtected = dashAttempt.status === 403 && dashAttempt.data.message === "Password change required";
    console.log("Test 3 (Dashboard 403):", report.test3_routeProtected);

    console.log("--- TEST 1 (Cont): Password Change API ---");
    const changePassRes = await user1Client.post(`${API_URL}/auth/force-change-password`, { newPassword: "SecurePassword1!" });
    report.test1_passwordChangeSuccess = changePassRes.status === 200;
    
    // Re-attempt Dashboard
    const dashAttempt2 = await user1Client.get(`${API_URL}/company/dashboard`);
    report.test1_dashboardAccessGranted = dashAttempt2.status === 200;
    console.log("Test 1 (Full Flow Success):", report.test1_dashboardAccessGranted);


    console.log("--- TEST 2 & TEST 4: Resend Credentials Flow ---");
    // Simulate approval without Email setup (will fail if email credentials are bad, or succeed. If it succeeds we mock it)
    const approveRes2 = await adminClient.post(`${API_URL}/admin/access-requests/${req2.id}/approve`);
    const dbReq2 = await prisma.accessRequest.findUnique({ where: { id: req2.id } });
    
    report.test2_deliveryStatusTracked = dbReq2.credentialDeliveryStatus === 'FAILED' || dbReq2.credentialDeliveryStatus === 'SENT';

    // Call Resend 5 times
    const initialUserCount = await prisma.user.count({ where: { email: 'sec2@test.com' } });
    const initialCompanyCount = await prisma.company.count({ where: { name: 'SecTest2 Co' } });

    for(let i=0; i<5; i++){
      await adminClient.post(`${API_URL}/admin/access-requests/${req2.id}/resend-credentials`);
    }

    const finalUserCount = await prisma.user.count({ where: { email: 'sec2@test.com' } });
    const finalCompanyCount = await prisma.company.count({ where: { name: 'SecTest2 Co' } });

    report.test4_noDuplicateProvisioning = initialUserCount === finalUserCount && initialCompanyCount === finalCompanyCount;
    
    const auditResends = await prisma.auditLog.count({ where: { action: 'CREDENTIALS_RESENT', target: `AccessRequest: ${req2.id}` }});
    const auditFailures = await prisma.auditLog.count({ where: { action: 'CREDENTIALS_DISPATCH_FAILED', target: `AccessRequest: ${req2.id}`, metadata: { path: '$.isResend', equals: true } }});
    
    report.test4_auditLogsGenerated = auditResends + auditFailures >= 5;

    console.log("Test 2 & 4 (Resend & Duplicates):", report.test4_noDuplicateProvisioning && report.test4_auditLogsGenerated);

  } catch (err) {
    console.error(err);
  } finally {
    // Cleanup
    await prisma.accessRequest.deleteMany({ where: { email: { in: ['sec1@test.com', 'sec2@test.com'] } } });
    await prisma.user.deleteMany({ where: { email: { in: ['sec1@test.com', 'sec2@test.com'] } } });
    await prisma.company.deleteMany({ where: { name: { in: ['SecTest1 Co', 'SecTest2 Co'] } } });
    await prisma.$disconnect();
  }

  console.log("\n=== FINAL TEST REPORT ===");
  console.log(JSON.stringify(report, null, 2));
}

testSecuritySprint();
