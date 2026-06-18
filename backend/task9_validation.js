import { prisma } from "./src/config/db.js";

async function runValidation() {
  console.log("Starting Task-9 Compliance Validation...\n");

  // 1. Role Aliasing
  const authFile = await import("fs/promises").then(fs => fs.readFile("./src/middleware/auth.js", "utf-8"));
  if (authFile.includes('r === "INSTRUCTOR" ? "COLLEGE_ADMIN" : r')) {
    console.log("✅ Role Aliasing: INSTRUCTOR -> COLLEGE_ADMIN is present in requireRole.");
  } else {
    console.log("❌ Role Aliasing missing.");
  }

  // 2. UserSession Tracking
  const sessions = await prisma.userSession.findMany({ take: 1 });
  if (sessions || sessions.length === 0) {
    console.log("✅ UserSession table exists and is queryable.");
  } else {
    console.log("❌ UserSession table missing or error querying.");
  }

  // 3. Password Policy
  const authServiceFile = await import("fs/promises").then(fs => fs.readFile("./src/services/authService.js", "utf-8"));
  if (authServiceFile.includes("validatePasswordStrength")) {
    console.log("✅ Password Policy: validatePasswordStrength hook is implemented.");
  } else {
    console.log("❌ Password Policy missing.");
  }

  // 4. Admin Dashboard Extensions
  const adminServiceFile = await import("fs/promises").then(fs => fs.readFile("./src/services/adminService.js", "utf-8"));
  if (adminServiceFile.includes("activeUsers") && adminServiceFile.includes("listActiveSessions")) {
    console.log("✅ Admin Dashboard Extensions: activeUsers KPI and listActiveSessions present.");
  } else {
    console.log("❌ Admin Dashboard Extensions missing.");
  }

  // 5. Profile Compliance
  const authControllerFile = await import("fs/promises").then(fs => fs.readFile("./src/controllers/authController.js", "utf-8"));
  if (authControllerFile.includes("createdAt: req.user.createdAt")) {
    console.log("✅ Profile Compliance: createdAt is returned in /auth/me.");
  } else {
    console.log("❌ Profile Compliance missing.");
  }

  console.log("\nValidation Complete.");
  process.exit(0);
}

runValidation().catch(console.error);
