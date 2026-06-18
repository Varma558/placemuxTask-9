import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    select: { name: true, email: true, role: true, companyId: true, collegeId: true, isVerified: true }
  });
  console.table(users);
}
main().finally(() => prisma.$disconnect());
