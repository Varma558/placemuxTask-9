import { PrismaClient } from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();
const API_URL = 'http://localhost:5000/api';

async function verify() {
  try {
    console.log("--- PHASE 4B VERIFICATION ---");
    
    const admin = await prisma.user.findFirst({ where: { role: 'COLLEGE_ADMIN' } });
    if (!admin) {
      console.log("No college admin found.");
      return;
    }

    // 1. Reset password to password123 to ensure test works
    const bcrypt = await import('bcryptjs');
    const hash = await bcrypt.default.hash("password123", 12);
    await prisma.user.update({
      where: { id: admin.id },
      data: { password: hash }
    });

    // Login as College Admin
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      email: admin.email,
      password: "password123"
    });
    
    // Extract cookies
    const cookieHeader = loginRes.headers['set-cookie'];
    if (!cookieHeader) {
      console.log("No cookie header found. Are you using httpOnly cookies?");
      return;
    }
    const cookies = cookieHeader.map(c => c.split(';')[0]).join('; ');
    const axiosInstance = axios.create({ headers: { Cookie: cookies } });

    // 2. Fetch Students
    // First, ensure there is a student linked to this college
    const anyStudent = await prisma.user.findFirst({ where: { role: 'STUDENT' } });
    if (anyStudent) {
      await prisma.user.update({
        where: { id: anyStudent.id },
        data: { collegeId: admin.collegeId }
      });
      await prisma.studentProfile.updateMany({
        where: { userId: anyStudent.id },
        data: { collegeId: admin.collegeId }
      });
    }

    console.log(`\nFetching students for college ${admin.collegeId}...`);
    const studentsRes = await axiosInstance.get(`${API_URL}/college/students`);
    console.log(`Found ${studentsRes.data.data.total} students.`);
    
    const student = studentsRes.data.data.students[0];
    if (!student) {
      console.log("No students found to verify.");
      return;
    }

    // 3. Verify Student (Toggle resumeVerified)
    const newStatus = !student.resumeVerified;
    console.log(`\nToggling resumeVerified to ${newStatus} for student ${student.id}...`);
    await axiosInstance.put(`${API_URL}/college/students/${student.id}/verify`, {
      resumeVerified: newStatus
    });
    
    console.log("Status updated successfully.");

    // 4. Check AuditLog
    console.log("\nChecking AuditLog...");
    const audit = await prisma.auditLog.findFirst({
      where: {
        userId: admin.id,
        action: "VERIFY_STUDENT",
        target: `User: ${student.id}`
      },
      orderBy: { createdAt: 'desc' }
    });

    if (audit) {
      console.log("✅ AuditLog found!");
      console.log(`Actor: ${audit.userId}, Action: ${audit.action}, Data: ${JSON.stringify(audit.metadata)}`);
    } else {
      console.log("❌ AuditLog not found.");
    }
    
    // 5. Check Recruiter candidate discovery filter
    console.log("\nChecking Recruiter Candidate Discovery Filter...");
    
    // We update all flags so it's fully verified to test the filter
    await axiosInstance.put(`${API_URL}/college/students/${student.id}/verify`, {
      resumeVerified: true,
      enrollmentVerified: true,
      profileVerified: true
    });
    console.log("Student is now FULLY VERIFIED.");

    // Get a recruiter or company admin
    const recruiter = await prisma.user.findFirst({ where: { OR: [{ role: 'RECRUITER' }, { role: 'COMPANY_ADMIN' }] } });
    if (!recruiter) {
      console.log("No recruiter or company admin found.");
      return;
    }

    await prisma.user.update({
      where: { id: recruiter.id },
      data: { password: hash }
    });
    
    const recLoginRes = await axios.post(`${API_URL}/auth/login`, {
      email: recruiter.email,
      password: "password123"
    });
    
    const recCookies = recLoginRes.headers['set-cookie'].map(c => c.split(';')[0]).join('; ');
    const recAxiosInstance = axios.create({ headers: { Cookie: recCookies } });

    const fullyVerifiedRes = await recAxiosInstance.get(`${API_URL}/company/candidates?verifiedStatus=FULLY_VERIFIED`);
    
    const verifiedCandidates = fullyVerifiedRes.data.data.candidates;
    console.log(`Found ${verifiedCandidates.length} FULLY_VERIFIED candidates.`);
    
    const found = verifiedCandidates.find(c => c.id === student.id);
    if (found) {
      console.log(`✅ Fully Verified candidate ${found.name} appeared in search with verificationCount: ${found.verificationCount}`);
    } else {
      console.log(`❌ Fully Verified candidate did not appear in search.`);
    }

    console.log("\nPhase 4B Verification Complete!");
    
  } catch (err) {
    console.error("Verification failed:", err.response?.data || err.message);
  } finally {
    await prisma.$disconnect();
  }
}

verify();
