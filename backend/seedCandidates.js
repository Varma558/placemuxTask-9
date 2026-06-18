import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function seed() {
  const students = await prisma.user.findMany({
    where: { role: "STUDENT", isVerified: true },
    include: { profile: true }
  });

  const jobs = await prisma.job.findMany({ take: 1 });
  const companyId = jobs.length ? jobs[0].companyId : 1;

  for (const student of students) {
    if (!student.profile) {
      await prisma.studentProfile.create({
        data: {
          userId: student.id,
          college: "Stanford University",
          graduationYear: 2026,
          skills: ["React", "Node.js", "TypeScript", "Python"],
          resumeUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
        }
      });
    } else {
      await prisma.studentProfile.update({
        where: { id: student.profile.id },
        data: {
          resumeUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
          skills: ["React", "Node.js", "TypeScript", "Python", "GraphQL", "AWS"]
        }
      });
    }

    // Add some Skill Passports
    await prisma.skillPassport.upsert({
      where: { userId_skillName: { userId: student.id, skillName: "Frontend Engineering" } },
      update: { score: 92 },
      create: { userId: student.id, skillName: "Frontend Engineering", score: 92 }
    });
    
    await prisma.skillPassport.upsert({
      where: { userId_skillName: { userId: student.id, skillName: "Backend Architecture" } },
      update: { score: 85 },
      create: { userId: student.id, skillName: "Backend Architecture", score: 85 }
    });

    // We don't necessarily need Assessment sessions, but let's give them a job application
    if (jobs.length > 0) {
      const existingApp = await prisma.jobApplication.findFirst({
        where: { userId: student.id, jobId: jobs[0].id }
      });
      if (!existingApp) {
        await prisma.jobApplication.create({
          data: {
            userId: student.id,
            jobId: jobs[0].id,
            status: "APPLIED"
          }
        });
      }
    }
  }

  console.log("Candidate seeded successfully");
}

seed().catch(console.error);
