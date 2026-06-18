import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
prisma.accessRequest.findMany().then(console.log).finally(() => prisma.$disconnect());
