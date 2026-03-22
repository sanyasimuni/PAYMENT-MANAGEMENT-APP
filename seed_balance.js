const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seed() {
  try {
    const user = await prisma.user.upsert({
      where: { email: 'alex.vance@ledger.id' },
      update: { balance: 250000 },
      create: { 
        email: 'alex.vance@ledger.id', 
        name: 'Alex Vance', 
        balance: 250000 
      }
    });
    console.log('Seeded user:', JSON.stringify(user));
  } catch (e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}

seed();
