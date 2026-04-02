const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.update({
    where: { email: 'rockykumar@gmail.com' },
    data: { balance: 50000 }
  });
  console.log('Balance updated for:', user.email, 'New balance:', user.balance);
}

main().catch(console.error).finally(() => prisma.$disconnect());
