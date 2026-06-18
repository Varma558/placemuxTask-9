import axios from 'axios';
import { PrismaClient } from '@prisma/client';
import { signAccessToken } from './src/utils/tokens.js';

const prisma = new PrismaClient();

async function test() {
  const admin = await prisma.user.findFirst({where:{role:'COMPANY_ADMIN'}});
  if (!admin) {
    console.log("No COMPANY_ADMIN found");
    return prisma.$disconnect();
  }
  const token = signAccessToken(admin);
  
  try {
    console.log("Testing GET /api/company/dashboard for user:", admin.id, "companyId:", admin.companyId);
    const res = await axios.get('http://localhost:5000/api/company/dashboard', {
      headers: { Cookie: `placemux_access_token=${token}` }
    });
    console.log("Status:", res.status);
    console.log("Data:", JSON.stringify(res.data).substring(0, 200));
  } catch (err) {
    console.log("Error status:", err.response?.status);
    console.log("Error data:", err.response?.data);
  }

  try {
    console.log("Testing GET /api/company/jobs");
    const res2 = await axios.get('http://localhost:5000/api/company/jobs', {
      headers: { Cookie: `placemux_access_token=${token}` }
    });
    console.log("Status:", res2.status);
  } catch (err) {
    console.log("Error status:", err.response?.status);
    console.log("Error data:", err.response?.data);
  }

  prisma.$disconnect();
}
test();
