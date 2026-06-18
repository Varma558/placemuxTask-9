import axios from "axios";
import { prisma } from "./src/config/db.js";
import { listCandidates } from "./src/services/companyService.js";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  validateStatus: () => true, // Don't throw on 4xx/5xx
});

async function runTests() {
  console.log("--- SECURITY VALIDATION ---");
  // 1. Test Rate Limiting
  console.log("Testing OTP Rate Limiting (expecting 429 after 5 requests)...");
  let lastStatus = 0;
  for (let i = 0; i < 6; i++) {
    const res = await api.post("/auth/resend-otp", { email: "nonexistent@test.com" });
    lastStatus = res.status;
  }
  console.log(`6th OTP request status: ${lastStatus} (Expected 429)`);

  // 2. Test Login & Cookie Creation
  console.log("Testing Login and Cookie Creation...");
  const loginRes = await api.post("/auth/login", { email: "recruiter@acme.com", password: "Password123!" });
  console.log(`Login status: ${loginRes.status}`);
  const cookies = loginRes.headers["set-cookie"] || [];
  console.log(`Set-Cookie header present: ${cookies.length > 0}`);
  const hasAccessToken = cookies.some(c => c.includes("placemux_access_token="));
  const hasHttpOnly = cookies.some(c => c.includes("HttpOnly"));
  console.log(`Has HttpOnly placemux_access_token: ${hasAccessToken && hasHttpOnly}`);
  
  // Extract cookie for next requests
  const cookieHeader = cookies.map(c => c.split(';')[0]).join('; ');

  // 3. Test Refresh & Logout
  console.log("Testing Logout...");
  const logoutRes = await api.post("/auth/logout", {}, { headers: { Cookie: cookieHeader } });
  console.log(`Logout status: ${logoutRes.status}`);
  const clearCookies = logoutRes.headers["set-cookie"] || [];
  console.log(`Clear-Cookie header present: ${clearCookies.some(c => c.includes("placemux_access_token=;"))}`);

  console.log("\n--- SCALABILITY & DATABASE VALIDATION ---");
  
  // 1. Verify Candidate Discovery (Database Filtering)
  const company = await prisma.company.findFirst();
  if (company) {
    const res = await listCandidates(company.id, { page: 1, limit: 10 });
    console.log(`Candidates fetched using Prisma filtering: ${res.total}`);
    if (res.candidates.length > 0) {
      console.log(`Top Candidate Score: ${res.candidates[0].jobReadinessScore}`);
    }
  }

  // 2. Test Score Recalculation
  const studentProfile = await prisma.studentProfile.findFirst({
    where: { currentReadinessScore: { gt: 0 } }
  });
  if (studentProfile) {
    console.log(`Verified Student Profile Scores exist: Readiness ${studentProfile.currentReadinessScore}, Assessment ${studentProfile.currentAssessmentAverage}`);
  }

  process.exit(0);
}

runTests();
