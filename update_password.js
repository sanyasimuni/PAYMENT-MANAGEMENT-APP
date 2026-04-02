const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.update({
    where: { email: 'rockykumar@gmail.com' },
    data: { passwordHash: hash }
  });
  console.log('Password updated for:', user.email);
}

main().catch(console.error).finally(() => prisma.$disconnect());
