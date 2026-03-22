import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import { prisma } from '../lib/prisma';

const router = Router();
router.use(authenticate);

// GET /api/v1/portfolio
router.get('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const trades = await prisma.trade.findMany({
      where: { userId: req.user!.id, status: 'filled' },
    });
    // Group holdings by symbol
    const holdingsMap = new Map<string, { quantity: number; totalCost: number }>();
    for (const t of trades) {
      const cur = holdingsMap.get(t.symbol) || { quantity: 0, totalCost: 0 };
      if (t.side === 'buy') {
        cur.quantity  += t.quantity;
        cur.totalCost += t.quantity * t.price;
      } else {
        cur.quantity  -= t.quantity;
        cur.totalCost -= t.quantity * t.price;
      }
      holdingsMap.set(t.symbol, cur);
    }
    const holdings = Array.from(holdingsMap.entries())
      .filter(([, v]) => v.quantity > 0)
      .map(([symbol, v]) => ({
        symbol,
        quantity: v.quantity,
        averageCost: v.totalCost / v.quantity,
      }));
    res.json({ success: true, data: { holdings } });
  } catch (err) { next(err); }
});

export default router;
