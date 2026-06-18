import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const questions = [
  ["What does SQL stand for?", "Structured Query Language", "Simple Query Logic", "System Queue Language", "Secure Query Layer", "A", "SQL", "EASY"],
  ["Which SQL clause filters grouped rows?", "WHERE", "HAVING", "ORDER BY", "LIMIT", "B", "SQL", "MEDIUM"],
  ["Which JOIN returns all rows from both sides when matched or unmatched?", "INNER JOIN", "LEFT JOIN", "FULL OUTER JOIN", "CROSS JOIN", "C", "SQL", "HARD"],
  ["Which Java keyword creates a subclass?", "extends", "implements", "inherits", "super", "A", "Java", "EASY"],
  ["Which collection avoids duplicate values in Java?", "List", "Set", "Map", "Queue", "B", "Java", "MEDIUM"],
  ["What is the purpose of the JVM?", "Compile TypeScript", "Execute Java bytecode", "Run SQL queries", "Render React", "B", "Java", "HARD"],
  ["Which hook manages local state in React?", "useMemo", "useState", "useEffect", "useRef", "B", "React", "EASY"],
  ["What does a React key help with?", "Routing", "Password hashing", "List reconciliation", "Database indexing", "C", "React", "MEDIUM"],
  ["Which Node.js module system uses import/export?", "CommonJS", "ES Modules", "AMD", "UMD only", "B", "Node", "EASY"],
  ["What does Express middleware commonly receive?", "req, res, next", "state, props", "ctx only", "socket only", "A", "Node", "MEDIUM"],
  ["Which bcrypt property makes hashes resistant to rainbow tables?", "Salt", "JWT", "Index", "Shard", "A", "Security", "MEDIUM"],
  ["What should APIs validate before database writes?", "Only CSS", "Input payloads", "Button colors", "Image dimensions only", "B", "Security", "EASY"]
];

async function main() {
  await prisma.recommendation.deleteMany();
  await prisma.jobRole.deleteMany();
  await prisma.response.deleteMany();
  await prisma.question.deleteMany();

  const adminPassword = await bcrypt.hash("Admin@12345", 12);
  await prisma.user.upsert({
    where: { email: "admin@placemux.com" },
    update: {},
    create: { name: "PlaceMux Admin", email: "admin@placemux.com", password: adminPassword, role: "ADMIN", isVerified: true }
  });

  const assessment = await prisma.assessment.upsert({
    where: { id: 1 },
    update: {},
    create: {
      title: "Foundation Skills CAT",
      description: "Adaptive assessment covering SQL, Java, React, Node, and secure development basics.",
      durationMinutes: 30,
      totalQuestions: 10,
      status: "PUBLISHED"
    }
  });

  for (const item of questions) {
    const [questionText, optionA, optionB, optionC, optionD, correctAnswer, skillTag, difficulty] = item;
    await prisma.question.create({
      data: { assessmentId: assessment.id, questionText, optionA, optionB, optionC, optionD, correctAnswer, skillTag, difficulty }
    });
  }

  const roles = [
    ["Backend Developer", "Build APIs, services, and data-backed business logic.", { Java: 70, SQL: 75, Node: 65 }],
    ["Frontend Developer", "Build polished user interfaces and assessment experiences.", { React: 75, Security: 50 }],
    ["Full Stack Developer", "Own end-to-end product features across frontend and backend.", { React: 65, Node: 65, SQL: 60 }],
    ["Data Analyst Intern", "Analyze student funnels, assessment quality, and cohort metrics.", { SQL: 80 }]
  ];

  for (const [roleName, description, requiredSkills] of roles) {
    await prisma.jobRole.create({ data: { roleName, description, requiredSkills } });
  }
}

main().finally(async () => prisma.$disconnect());
