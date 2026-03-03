/**
 * Run with: npm run db:seed
 * Seeds the database with system statuses and demo missions.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SYSTEM_STATUSES = [
  { name: "On-Site", color: "#2E7D32", isSystem: true },
  { name: "Work From Home", color: "#1565C0", isSystem: true },
  { name: "Paid Leave", color: "#6A1B9A", isSystem: true },
  { name: "Sick Leave", color: "#C62828", isSystem: true },
  { name: "Public Holiday", color: "#E65100", isSystem: true },
  { name: "Study", color: "#00695C", isSystem: true },
  { name: "Unpaid Leave", color: "#4E342E", isSystem: true },
  { name: "Training", color: "#0277BD", isSystem: true },
];

const DEMO_MISSIONS = [
  { name: "Project Alpha" },
  { name: "Project Beta" },
  { name: "Project Gamma" },
  { name: "Project Delta" },
];

async function main() {
  console.log("🌱  Seeding system statuses…");
  for (const status of SYSTEM_STATUSES) {
    const existing = await prisma.status.findFirst({
      where: { name: status.name },
    });
    if (!existing) {
      await prisma.status.create({ data: status });
      console.log(`  ✔ Created status: ${status.name}`);
    } else {
      console.log(`  – Status already exists: ${status.name}`);
    }
  }

  console.log("🌱  Seeding demo missions…");
  for (const mission of DEMO_MISSIONS) {
    const existing = await prisma.mission.findFirst({
      where: { name: mission.name },
    });
    if (!existing) {
      await prisma.mission.create({ data: mission });
      console.log(`  ✔ Created mission: ${mission.name}`);
    } else {
      console.log(`  – Mission already exists: ${mission.name}`);
    }
  }

  console.log("✅  Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
