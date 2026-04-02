const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const user = await prisma.user.findFirst({ where: { name: 'Rocky Kumar' } });
    if (!user) {
      console.error("No user found with name 'Rocky Kumar'.");
      return;
    }

    const transactions = [
      {
        userId: user.id,
        amount: 12400,
        recipient: "Chase Manhattan - Wire Transfer",
        type: "RECEIVE",
        method: "WIRE",
        status: "COMPLETED",
        createdAt: new Date(),
      },
      {
        userId: user.id,
        amount: 3120.50,
        recipient: "PhonePe Business Settlement",
        type: "RECEIVE",
        method: "PHONEPE",
        status: "PENDING",
        createdAt: new Date(),
      },
      {
        userId: user.id,
        amount: 2100.00,
        recipient: "AWS Infrastructure Payment",
        type: "RECEIVE",
        method: "CLOUD",
        status: "COMPLETED",
        createdAt: new Date(Date.now() - 86400000), // Yesterday
      },
      {
        userId: user.id,
        amount: 840.00,
        recipient: "Google Pay Merchant Credit",
        type: "RECEIVE",
        method: "GPAY",
        status: "COMPLETED",
        createdAt: new Date(Date.now() - 86400000), // Yesterday
      }
    ];

    for (const tx of transactions) {
      await prisma.transaction.create({ data: tx });
    }
    console.log("Mock transactions seeded successfully.");
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
