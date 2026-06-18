import { prisma } from "./src/config/db.js";
import { recalculateStudentScores } from "./src/services/scoreService.js";

async function run() {
  console.log("Starting score backfill migration...");
  const profiles = await prisma.studentProfile.findMany({
    select: { userId: true }
  });

  let count = 0;
  for (const p of profiles) {
    await recalculateStudentScores(p.userId);
    count++;
  }

  console.log(`Successfully migrated scores for ${count} students.`);
  process.exit(0);
}

run().catch((e) => {
  console.error("Migration failed:", e);
  process.exit(1);
});
