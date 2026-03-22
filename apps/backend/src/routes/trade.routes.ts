import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';

const router = Router();
router.use(authenticate);

// GET /api/v1/trades
router.get('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { page = '1', limit = '20', symbol } = req.query as Record<string, string>;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const where = { userId: req.user!.id, ...(symbol ? { symbol: symbol.toUpperCase() } : {}) };
    const [trades, total] = await Promise.all([
      prisma.trade.findMany({ where, skip, take: parseInt(limit), orderBy: { createdAt: 'desc' } }),
      prisma.trade.count({ where }),
    ]);
    res.json({ success: true, data: trades, meta: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / parseInt(limit)) } });
  } catch (err) { next(err); }
});

// POST /api/v1/trades
router.post('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { symbol, type, side, quantity, price } = req.body as {
      symbol: string; type: string; side: string; quantity: number; price: number;
    };
    if (!symbol || !type || !side || !quantity || !price) throw new AppError('Missing required trade fields', 400);
    const trade = await prisma.trade.create({
      data: { userId: req.user!.id, symbol: symbol.toUpperCase(), type, side, quantity, price, status: 'pending' },
    });
    res.status(201).json({ success: true, data: trade });
  } catch (err) { next(err); }
});

export default router;
