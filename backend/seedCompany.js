import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create Test Company
  const company = await prisma.company.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: "Acme Corp",
      website: "https://acme.example.com",
      verified: true
    }
  });

  // Create COMPANY_ADMIN User
  const passwordHash = await bcrypt.hash("Password123!", 10);
  const admin = await prisma.user.upsert({
    where: { email: "recruiter@acme.com" },
    update: { companyId: company.id, role: "COMPANY_ADMIN", isVerified: true },
    create: {
      name: "Alice Recruiter",
      email: "recruiter@acme.com",
      password: passwordHash,
      role: "COMPANY_ADMIN",
      companyId: company.id,
      isVerified: true
    }
  });

  console.log(`Test Company: ${company.name}`);
  console.log(`Test Recruiter: ${admin.email} / Password123!`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
