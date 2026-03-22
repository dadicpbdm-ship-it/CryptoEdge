import { prisma } from '../src/lib/prisma';
import bcrypt from 'bcryptjs';

async function main() {
  console.log('🌱 Seeding database...');

  // Admin user
  const adminHash = await bcrypt.hash('Admin@1234!', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@cryptoedge.io' },
    update: {},
    create: { email: 'admin@cryptoedge.io', username: 'admin', passwordHash: adminHash, role: 'admin' },
  });

  // Demo trader
  const traderHash = await bcrypt.hash('Trader@1234!', 12);
  const trader = await prisma.user.upsert({
    where: { email: 'demo@cryptoedge.io' },
    update: {},
    create: { email: 'demo@cryptoedge.io', username: 'demo_trader', passwordHash: traderHash, role: 'trader' },
  });

  // Demo trades
  await prisma.trade.createMany({
    data: [
      { userId: trader.id, symbol: 'BTC', type: 'market', side: 'buy',  quantity: 0.5,  price: 60000, status: 'filled' },
      { userId: trader.id, symbol: 'ETH', type: 'limit',  side: 'buy',  quantity: 2.0,  price: 3200,  status: 'filled' },
      { userId: trader.id, symbol: 'SOL', type: 'market', side: 'buy',  quantity: 10.0, price: 150,   status: 'filled' },
    ],
    skipDuplicates: true,
  });

  console.log(`✅ Seeded: admin=${admin.email}, trader=${trader.email}`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
