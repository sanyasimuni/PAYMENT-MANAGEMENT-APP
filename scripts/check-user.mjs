import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'sanyasimuni@goodscore.app';
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.log('User not found');
    return;
  }
  console.log('User found:', user.email);
  console.log('Password hash:', user.passwordHash);
  
  const ok = await bcrypt.compare('Sanyasi@123', user.passwordHash);
  console.log('Password match?', ok);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
