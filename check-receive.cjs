const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { type: 'RECEIVE' },
      take: 5
    });
    console.log(JSON.stringify(transactions, null, 2));
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
