import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { cacheGet, cacheSet } from '../lib/redis';

const router = Router();
router.use(authenticate);

// GET /api/v1/market/tickers
router.get('/tickers', async (_req, res, next) => {
  try {
    const cacheKey = 'market:tickers';
    const cached = await cacheGet(cacheKey);
    if (cached) return res.json({ success: true, data: cached });

    // Placeholder — replace with CoinGecko / Binance feed integration
    const tickers = [
      { symbol: 'BTC', name: 'Bitcoin',  price: 65200,  change24h: 1234.5, changePercent24h: 1.93 },
      { symbol: 'ETH', name: 'Ethereum', price: 3480.2, change24h: -42.1,  changePercent24h: -1.20 },
      { symbol: 'SOL', name: 'Solana',   price: 172.4,  change24h: 8.7,    changePercent24h: 5.32 },
    ];
    await cacheSet(cacheKey, tickers, 30); // Cache 30s
    res.json({ success: true, data: tickers });
  } catch (err) { next(err); }
});

export default router;
