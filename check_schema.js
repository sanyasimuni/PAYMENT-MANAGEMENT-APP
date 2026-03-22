const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkSchema() {
  try {
    const user = await prisma.user.findFirst();
    if (!user) {
      console.log('No user found, but checking keys of a potential object...');
    } else {
      console.log('User found. Keys:', Object.keys(user));
    }
  } catch (error) {
    console.error('ERROR during schema check:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkSchema();
