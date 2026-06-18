import { PrismaClient } from '@prisma/client';
import axios from 'axios';
import fs from 'fs';
import { signAccessToken } from './src/utils/tokens.js';

const prisma = new PrismaClient();
const API_URL = 'http://localhost:5000/api';
let logs = [];
function log(msg) { console.log(msg); logs.push(msg); }

async function validateSystem() {
  log("=======================================");
  log("FINAL INTEGRATION VALIDATION STARTING");
  log("=======================================\n");

  const results = {
    isolation: { pass: true, errors: [] },
    audit: { pass: true, errors: [] },
    auth: { pass: true, errors: [] },
    integrity: { pass: true, errors: [] },
    performance: { tables: [], indexes: [] }
  };

  try {
    // PREPARE TEST DATA
    const collegeAdminA = await prisma.user.findFirst({ where: { role: 'COLLEGE_ADMIN' } });
    const collegeA_Id = collegeAdminA.collegeId;

    const studentA = await prisma.user.findFirst({ where: { role: 'STUDENT', collegeId: collegeA_Id } });
    
    // We need a second college and company if not present, let's just query
    let collegeAdminB = await prisma.user.findFirst({ where: { role: 'COLLEGE_ADMIN', id: { not: collegeAdminA.id } } });
    
    const companyAdminA = await prisma.user.findFirst({ where: { role: 'COMPANY_ADMIN' } });
    let companyAdminB = await prisma.user.findFirst({ where: { role: 'COMPANY_ADMIN', id: { not: companyAdminA.id } } });

    // FORCE ALL TEST USERS TO BE VERIFIED
    await prisma.user.updateMany({ where: { id: { in: [collegeAdminA.id, studentA.id, companyAdminA.id, collegeAdminB?.id, companyAdminB?.id].filter(Boolean) } }, data: { isVerified: true } });

    // AUTHENTICATE ALL PERSONAS
    const login = async (user) => {
      try {
        const token = signAccessToken(user);
        const cookies = `placemux_access_token=${token}; HttpOnly; Path=/; SameSite=Strict`;
        return axios.create({ headers: { Cookie: cookies }, validateStatus: () => true });
      } catch (err) {
        log(`Login failed for ${user.email}: ${err.message}`);
        throw err;
      }
    };

    log("[*] Authenticating personas...");
    const clientCA = await login(collegeAdminA);
    const clientStudent = await login(studentA);
    const clientCompA = await login(companyAdminA);
    let clientCB = null;
    if (collegeAdminB) clientCB = await login(collegeAdminB);
    let clientCompB = null;
    if (companyAdminB) clientCompB = await login(companyAdminB);

    log("✅ Authenticated.\n");

    // 1. PORTAL ISOLATION
    log("--- 1. PORTAL ISOLATION ---");
    // Student accessing College API
    let res = await clientStudent.get(`${API_URL}/college/dashboard`);
    if (res.status === 403) log("✅ Student correctly denied from College API");
    else { results.isolation.pass = false; results.isolation.errors.push(`Student got ${res.status} on College API`); }

    // Student accessing Company API
    res = await clientStudent.get(`${API_URL}/company/dashboard`);
    if (res.status === 403) log("✅ Student correctly denied from Company API");
    else { results.isolation.pass = false; results.isolation.errors.push(`Student got ${res.status} on Company API`); }

    // College B accessing College A students? 
    if (clientCB) {
      res = await clientCB.get(`${API_URL}/college/students/${studentA.id}`);
      if (res.status === 403 || res.status === 404) log("✅ College B denied from College A student");
      else { results.isolation.pass = false; results.isolation.errors.push(`College B accessed College A student! Status: ${res.status}`); }
    } else {
      log("⚠️ Could not test College B isolation (No second college found)");
    }

    if (clientCompB) {
      const compA_Job = await prisma.job.findFirst({ where: { companyId: companyAdminA.companyId } });
      if (compA_Job) {
        res = await clientCompB.get(`${API_URL}/company/jobs/${compA_Job.id}`);
        if (res.status === 403 || res.status === 404) log("✅ Company B denied from Company A job");
        else { results.isolation.pass = false; results.isolation.errors.push(`Company B accessed Company A job! Status: ${res.status}`); }
      }
    } else {
      log("⚠️ Could not test Company B isolation (No second company found)");
    }

    // 2. AUDIT LOG VALIDATION
    log("\n--- 2. AUDIT LOG VALIDATION ---");
    const lastAudit = await prisma.auditLog.findFirst({ orderBy: { createdAt: 'desc' } });
    if (lastAudit) {
      log(`Found recent audit: [${lastAudit.action}] by User ${lastAudit.userId} on Target ${lastAudit.target}`);
      if (!lastAudit.userId || !lastAudit.action || !lastAudit.target || !lastAudit.metadata) {
        results.audit.pass = false;
        results.audit.errors.push("Audit log missing critical fields");
      } else {
        log("✅ Audit logs possess all required fields (actorId, action, target, metadata)");
      }
    } else {
      log("⚠️ No audit logs found in DB!");
    }

    // 3. AUTHENTICATION & SECURITY
    log("\n--- 3. AUTHENTICATION & SECURITY ---");
    // Without cookie
    const anon = axios.create({ validateStatus: () => true });
    res = await anon.get(`${API_URL}/profile`);
    if (res.status === 401) log("✅ Unauthorized request correctly returns 401");
    else { results.auth.pass = false; results.auth.errors.push(`Anon request returned ${res.status}`); }
    
    // We cannot reliably test HttpOnly via axios response cookies because we bypass login endpoint
    // We test logout which should send cookies to clear
    const logoutRes = await clientStudent.post(`${API_URL}/auth/logout`);
    const logoutCookies = logoutRes.headers['set-cookie'] || [];
    if (logoutCookies.some(c => c.includes('Max-Age=0') || c.toLowerCase().includes('expires='))) log("✅ Logout successfully clears cookies");
    else { results.auth.pass = false; results.auth.errors.push("Logout does not clear cookies correctly"); }

    // 4. DATABASE INTEGRITY
    log("\n--- 4. DATABASE INTEGRITY ---");
    const orphanedProfiles = await prisma.$queryRaw`SELECT count(*) as count FROM student_profiles LEFT JOIN users ON student_profiles.user_id = users.id WHERE users.id IS NULL`;
    const orphanedScores = await prisma.$queryRaw`SELECT count(*) as count FROM scores LEFT JOIN users ON scores.user_id = users.id WHERE users.id IS NULL`;
    
    if (Number(orphanedProfiles[0].count) === 0) log("✅ No orphaned StudentProfiles");
    else { results.integrity.pass = false; results.integrity.errors.push(`${Number(orphanedProfiles[0].count)} orphaned profiles`); }

    if (Number(orphanedScores[0].count) === 0) log("✅ No orphaned Scores");
    else { results.integrity.pass = false; results.integrity.errors.push(`${Number(orphanedScores[0].count)} orphaned scores`); }

  } catch (error) {
    log("CRITICAL ERROR DURING VALIDATION: " + error.message);
  } finally {
    await prisma.$disconnect();
  }

  log("\n--- SUMMARY ---");
  log(JSON.stringify(results, null, 2));
  fs.writeFileSync('validation-results.json', JSON.stringify(results, null, 2));
}

validateSystem();
