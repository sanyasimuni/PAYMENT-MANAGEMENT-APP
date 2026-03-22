const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'file:./prisma/prisma/dev.db'
    }
  }
});

async function check() {
  try {
    const user = await prisma.user.findFirst();
    console.log('User keys in prisma/prisma/dev.db:', Object.keys(user || {}));
  } catch (error) {
    console.error('ERROR during check:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

check();
