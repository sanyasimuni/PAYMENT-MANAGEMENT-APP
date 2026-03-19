// Add missing columns to BOTH dev.db files
const path = require('path');
const { PrismaClient } = require(path.join(__dirname, 'node_modules', '@prisma', 'client'));

async function addColumns(dbUrl, label) {
  process.env.DATABASE_URL = dbUrl;
  const pc = new PrismaClient({ log: [] });
  try {
    const cols = await pc.$queryRawUnsafe('PRAGMA table_info(User)');
    const names = cols.map(c => c.name);
    console.log(label, 'columns:', names);
    
    if (!names.includes('avatarUrl')) {
      await pc.$executeRawUnsafe("ALTER TABLE User ADD COLUMN avatarUrl TEXT");
      console.log(label, '→ Added avatarUrl ✓');
    } else {
      console.log(label, '→ avatarUrl exists');
    }
    if (!names.includes('twoFaEnabled')) {
      await pc.$executeRawUnsafe("ALTER TABLE User ADD COLUMN twoFaEnabled INTEGER NOT NULL DEFAULT 0");
      console.log(label, '→ Added twoFaEnabled ✓');
    } else {
      console.log(label, '→ twoFaEnabled exists');
    }
  } catch(e) {
    console.error(label, 'Error:', e.message);
  } finally {
    await pc.$disconnect();
  }
}

(async () => {
  await addColumns('file:./dev.db', 'root/dev.db');
  await addColumns('file:./prisma/dev.db', 'prisma/dev.db');
  console.log('Done!');
})();
