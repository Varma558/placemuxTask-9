import axios from "axios";
import { prisma } from "./src/config/db.js";
import bcrypt from "bcryptjs";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  validateStatus: () => true
});

async function investigate() {
  console.log("=== REGRESSION INVESTIGATION ===");
  
  // 1. Verify Student Login
  console.log("\n[1] Verifying Student Login");
  
  // Create a verified student
  const email = `teststudent_${Date.now()}@example.com`;
  const hashed = await bcrypt.hash("Valid@123", 12);
  const user = await prisma.user.create({
    data: { name: "Test Student", email, password: hashed, role: "STUDENT", isVerified: true }
  });
  
  const loginRes = await api.post("/auth/login", { email, password: "Valid@123" });
  console.log(`Login Status: ${loginRes.status}`);
  const cookies = loginRes.headers["set-cookie"];
  const cookieStr = cookies ? cookies[0].split(";")[0] : "";
  api.defaults.headers.Cookie = cookieStr;

  const meRes = await api.get("/auth/me");
  console.log(`/auth/me Status: ${meRes.status}`);
  console.log("User object initialized correctly:", !!meRes.data.data.id);

  // 2. Verify Student APIs
  console.log("\n[2] Verifying Student APIs");
  const endpoints = [
    "/profile/me",
    "/passport/me",
    "/recommendation/me",
    "/assessment",
    "/analytics/dashboard"
  ];

  for (const ep of endpoints) {
    const res = await api.get(ep);
    console.log(`\nURL: ${ep}`);
    console.log(`Status code: ${res.status}`);
    console.log(`Response body shape: ${JSON.stringify(Object.keys(res.data))}`);
    if (res.data.data) {
      console.log(`Contains 'data' property? YES`);
      console.log(`Inner data shape: ${JSON.stringify(Object.keys(res.data.data))}`);
    }
  }

  await prisma.user.delete({ where: { id: user.id } });
  process.exit(0);
}

investigate().catch(console.error);
