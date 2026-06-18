import axios from "axios";
import { prisma } from "./src/config/db.js";

import jwt from "jsonwebtoken";
import { env } from "./src/config/env.js";

async function runTests() {
  console.log("--- CREATING TEST COLLEGE AND ADMIN ---");
  
  // 1. Create a College
  const college = await prisma.college.upsert({
    where: { code: "TEST_COL" },
    update: {},
    create: {
      name: "Test College",
      code: "TEST_COL",
      location: "San Francisco"
    }
  });
  console.log(`College Created: ${college.name}`);

  // 2. Create a College Admin
  let admin = await prisma.user.findUnique({ where: { email: "college@placemux.com" } });
  if (!admin) {
    admin = await prisma.user.create({
      data: {
        name: "College Admin",
        email: "college@placemux.com",
        password: "$2b$10$7/O4A8d8k8wT6Q3O0wG9O.e6z4xH5x8g5v5B5Q5z5r5M5b5o5v5u5", // Dummy hash
        role: "COLLEGE_ADMIN",
        isVerified: true,
        collegeId: college.id
      }
    });
  }
  console.log(`Admin created/found: ${admin.email}`);

  // 3. Test API via login
  const api = axios.create({
    baseURL: "http://localhost:5000/api",
    validateStatus: () => true, // Don't throw on 4xx/5xx
  });

  const token = jwt.sign(
    { sub: admin.id, role: admin.role },
    env.jwtAccessSecret,
    { expiresIn: "15m" }
  );

  console.log("--- TESTING DASHBOARD API ---");
  const res = await api.get("/college/dashboard", {
    headers: { Authorization: `Bearer ${token}` }
  });

  console.log(`Dashboard API status: ${res.status}`);
  console.log(`Dashboard Metrics: ${JSON.stringify(res.data, null, 2)}`);

  process.exit(0);
}

runTests();
