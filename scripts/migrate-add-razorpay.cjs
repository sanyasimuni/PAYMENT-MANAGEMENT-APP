// Migration script: Add missing Razorpay columns to User table in prisma/dev.db
const path = require('path');
const fs = require('fs');
const dbPath = path.resolve(process.cwd(), 'prisma/dev.db');
console.log('Database path:', dbPath);

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: { db: { url: `file:${dbPath}` } }
});

async function migrate() {
  try {
    const columns = await prisma.$queryRaw`PRAGMA table_info(User)`;
    const colNames = columns.map(c => c.name);
    console.log('Existing User columns:', colNames.join(', '));

    const missingColumns = [
      { name: 'razorpayOrderId', sql: 'ALTER TABLE "User" ADD COLUMN "razorpayOrderId" TEXT' },
      { name: 'razorpayPaymentId', sql: 'ALTER TABLE "User" ADD COLUMN "razorpayPaymentId" TEXT' },
      { name: 'subscriptionStatus', sql: 'ALTER TABLE "User" ADD COLUMN "subscriptionStatus" TEXT' },
      { name: 'stripeCustomerId', sql: 'ALTER TABLE "User" ADD COLUMN "stripeCustomerId" TEXT' },
      { name: 'stripeSubscriptionId', sql: 'ALTER TABLE "User" ADD COLUMN "stripeSubscriptionId" TEXT' },
      { name: 'stripeSubscriptionStatus', sql: 'ALTER TABLE "User" ADD COLUMN "stripeSubscriptionStatus" TEXT' },
    ];

    for (const col of missingColumns) {
      if (!colNames.includes(col.name)) {
        console.log('Adding column:', col.name);
        await prisma.$executeRawUnsafe(col.sql);
        console.log('  ✅ Added', col.name);
      } else {
        console.log('  ✓ Already exists:', col.name);
      }
    }

    const updatedCols = await prisma.$queryRaw`PRAGMA table_info(User)`;
    console.log('\nFinal columns:', updatedCols.map(c => c.name).join(', '));
    console.log('\n✅ Migration complete!');
  } catch (err) {
    console.error('Migration error:', err.message);
    console.error(err.stack);
  } finally {
    await prisma.$disconnect();
  }
}

migrate();
