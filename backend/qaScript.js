import { PrismaClient } from '@prisma/client';
import axios from 'axios';
import { signAccessToken } from './src/utils/tokens.js';

const prisma = new PrismaClient();
const API_URL = 'http://localhost:5000/api';

async function qaSystem() {
  const report = {
    testAccounts: [],
    studentPortal: { pass: 0, fail: 0, bugs: [] },
    companyPortal: { pass: 0, fail: 0, bugs: [] },
    collegePortal: { pass: 0, fail: 0, bugs: [] },
    adminPortal: { pass: 0, fail: 0, bugs: [] },
    security: { pass: 0, fail: 0, bugs: [] }
  };

  try {
    // PHASE 1: DISCOVER TEST ACCOUNTS
    report.testAccounts = await prisma.user.findMany({
      select: { name: true, email: true, role: true, companyId: true, collegeId: true, isVerified: true }
    });

    const login = async (role) => {
      const user = await prisma.user.findFirst({ where: { role, isVerified: true } });
      if (!user) return null;
      const token = signAccessToken(user);
      const cookies = `placemux_access_token=${token}; HttpOnly; Path=/; SameSite=Strict`;
      return { client: axios.create({ headers: { Cookie: cookies }, validateStatus: () => true }), user };
    };

    const studentCtx = await login('STUDENT');
    const companyCtx = await login('COMPANY_ADMIN');
    const collegeCtx = await login('COLLEGE_ADMIN');
    const adminCtx = await login('ADMIN');

    // PHASE 2: STUDENT PORTAL
    if (studentCtx) {
      let res = await studentCtx.client.get(`${API_URL}/profile/me`);
      if (res.status === 200) report.studentPortal.pass++; else { report.studentPortal.fail++; report.studentPortal.bugs.push(`Student profile view failed with ${res.status}`); }

      res = await studentCtx.client.get(`${API_URL}/assessment`);
      if (res.status === 200) report.studentPortal.pass++; else { report.studentPortal.fail++; report.studentPortal.bugs.push(`Student assessments view failed with ${res.status}`); }

      res = await studentCtx.client.get(`${API_URL}/passport/me`);
      if (res.status === 200) report.studentPortal.pass++; else { report.studentPortal.fail++; report.studentPortal.bugs.push(`Student passport view failed with ${res.status}`); }

      res = await studentCtx.client.get(`${API_URL}/recommendation/me`);
      if (res.status === 200) report.studentPortal.pass++; else { report.studentPortal.fail++; report.studentPortal.bugs.push(`Student recommendations view failed with ${res.status}`); }
    } else {
      report.studentPortal.bugs.push("Could not login as Student");
    }

    // PHASE 3: COMPANY PORTAL
    if (companyCtx) {
      let res = await companyCtx.client.get(`${API_URL}/company/dashboard`);
      if (res.status === 200) report.companyPortal.pass++; else { report.companyPortal.fail++; report.companyPortal.bugs.push(`Company dashboard failed with ${res.status}`); }

      res = await companyCtx.client.get(`${API_URL}/company/jobs`);
      if (res.status === 200) report.companyPortal.pass++; else { report.companyPortal.fail++; report.companyPortal.bugs.push(`Company jobs view failed with ${res.status}`); }

      res = await companyCtx.client.get(`${API_URL}/company/candidates`);
      if (res.status === 200) report.companyPortal.pass++; else { report.companyPortal.fail++; report.companyPortal.bugs.push(`Company candidates view failed with ${res.status}`); }
    } else {
      report.companyPortal.bugs.push("Could not login as Company Admin");
    }

    // PHASE 4: COLLEGE PORTAL
    if (collegeCtx) {
      let res = await collegeCtx.client.get(`${API_URL}/college/dashboard`);
      if (res.status === 200) report.collegePortal.pass++; else { report.collegePortal.fail++; report.collegePortal.bugs.push(`College dashboard failed with ${res.status}`); }

      res = await collegeCtx.client.get(`${API_URL}/college/students`);
      if (res.status === 200) report.collegePortal.pass++; else { report.collegePortal.fail++; report.collegePortal.bugs.push(`College students list failed with ${res.status}`); }

      res = await collegeCtx.client.get(`${API_URL}/college/analytics/overview`);
      if (res.status === 200) report.collegePortal.pass++; else { report.collegePortal.fail++; report.collegePortal.bugs.push(`College analytics overview failed with ${res.status}`); }
    } else {
      report.collegePortal.bugs.push("Could not login as College Admin");
    }

    // PHASE 5: ADMIN PORTAL
    if (adminCtx) {
      let res = await adminCtx.client.get(`${API_URL}/admin/dashboard/stats`);
      if (res.status === 200) report.adminPortal.pass++; else { report.adminPortal.fail++; report.adminPortal.bugs.push(`Admin metrics failed with ${res.status}`); }

      res = await adminCtx.client.get(`${API_URL}/admin/users`);
      if (res.status === 200) report.adminPortal.pass++; else { report.adminPortal.fail++; report.adminPortal.bugs.push(`Admin users view failed with ${res.status}`); }

      res = await adminCtx.client.get(`${API_URL}/admin/assessments`);
      if (res.status === 200) report.adminPortal.pass++; else { report.adminPortal.fail++; report.adminPortal.bugs.push(`Admin assessments view failed with ${res.status}`); }

      res = await adminCtx.client.get(`${API_URL}/admin/audit-logs`);
      if (res.status === 200) report.adminPortal.pass++; else { report.adminPortal.fail++; report.adminPortal.bugs.push(`Admin audit logs failed with ${res.status}`); }
    } else {
      report.adminPortal.bugs.push("Could not login as Admin");
    }

    // PHASE 6: SECURITY TESTING
    if (studentCtx && adminCtx && companyCtx && collegeCtx) {
      let res = await studentCtx.client.get(`${API_URL}/admin/users`);
      if (res.status === 403) report.security.pass++; else { report.security.fail++; report.security.bugs.push(`Student could access Admin route (${res.status})`); }

      res = await studentCtx.client.get(`${API_URL}/company/dashboard`);
      if (res.status === 403) report.security.pass++; else { report.security.fail++; report.security.bugs.push(`Student could access Company route (${res.status})`); }

      res = await studentCtx.client.get(`${API_URL}/college/dashboard`);
      if (res.status === 403) report.security.pass++; else { report.security.fail++; report.security.bugs.push(`Student could access College route (${res.status})`); }

      const anonClient = axios.create({ validateStatus: () => true });
      res = await anonClient.get(`${API_URL}/profile`);
      if (res.status === 401) report.security.pass++; else { report.security.fail++; report.security.bugs.push(`Unauthorized request got ${res.status} instead of 401`); }
    }

  } catch (error) {
    console.error("QA Script error:", error);
  } finally {
    await prisma.$disconnect();
  }

  console.log(JSON.stringify(report, null, 2));
}

qaSystem();
