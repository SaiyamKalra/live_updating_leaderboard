import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const leaderboardSeedData = [
    { username: "Saiyam", email: "saiyam@example.com", score: 120 },
    { username: "Aarav", email: "aarav@example.com", score: 95 },
    { username: "Ishita", email: "ishita@example.com", score: 150 },
    { username: "Rohan", email: "rohan@example.com", score: 80 },
    { username: "Meera", email: "meera@example.com", score: 200 },
    { username: "Kabir", email: "kabir@example.com", score: 170 },
    { username: "Ananya", email: "ananya@example.com", score: 60 },
    { username: "Vivaan", email: "vivaan@example.com", score: 140 },
    { username: "Diya", email: "diya@example.com", score: 110 },
    { username: "Arjun", email: "arjun@example.com", score: 130 }
  ];

  await prisma.leaderboard.createMany({
    data: leaderboardSeedData
  });

  console.log("Seeding completed 🌱");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });