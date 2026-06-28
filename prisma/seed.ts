import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Create a test user
  const hashedPassword = await bcrypt.hash('password123', 12);
  
  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      name: 'Test User',
      password: hashedPassword,
      initialCapital: 50000,
      currentBalance: 50000,
    },
  });

  console.log('Created test user:', user.email);

  // Create a screener configuration
  const screener = await prisma.screener.upsert({
    where: {
      userId_name: {
        userId: user.id,
        name: 'NIFTYSMALLCAP50',
      },
    },
    update: {},
    create: {
      userId: user.id,
      name: 'NIFTYSMALLCAP50',
      isActive: true,
      initialCapital: 50000,
      positionSizeDivisor: 10,
      maxLotsPerStock: 3,
      freshBuyAllowed: true,
      averageBuyAllowed: true,
      averageTriggerPct: 3.0,
      exitTargetPct: 6.0,
      maxBuysPerDay: 1,
    },
  });

  console.log('Created screener:', screener.name);
  console.log('\nSeed completed!');
  console.log('\nYou can now sign in with:');
  console.log('Email: test@example.com');
  console.log('Password: password123');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

