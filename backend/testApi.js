import axios from 'axios';
import { PrismaClient } from '@prisma/client';
import { signAccessToken } from './src/utils/tokens.js';

const prisma = new PrismaClient();

async function test() {
  const admin = await prisma.user.findFirst({where:{role:'ADMIN'}});
  const token = signAccessToken(admin);
  try {
    const res = await axios.get('http://localhost:5000/api/admin/access-requests', {
      params: { status: 'PENDING', limit: 50 },
      headers: { Cookie: `placemux_access_token=${token}` }
    });
    console.log("Status:", res.status);
    console.log("Data:", JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.log("Error status:", err.response?.status);
    console.log("Error data:", err.response?.data);
  } finally {
    prisma.$disconnect();
  }
}
test();
