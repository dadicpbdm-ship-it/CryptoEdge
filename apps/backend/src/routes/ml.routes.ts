import { Router } from 'express';
import axios from 'axios';
import { authenticate } from '../middleware/auth.middleware';
import { cacheGet, cacheSet } from '../lib/redis';

const router   = Router();
const ML_URL   = process.env.ML_SERVICE_URL || 'http://localhost:8000';
router.use(authenticate);

// GET /api/v1/ml/predict/:symbol
router.get('/predict/:symbol', async (req, res, next) => {
  try {
    const { symbol } = req.params;
    const { horizon = '1d' } = req.query as { horizon?: string };
    const cacheKey = `ml:predict:${symbol}:${horizon}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return res.json({ success: true, data: cached });
    const { data } = await axios.get(`${ML_URL}/predict/${symbol}`, { params: { horizon }, timeout: 10_000 });
    await cacheSet(cacheKey, data, 300); // Cache 5 min
    res.json({ success: true, data });
  } catch (err) { next(err); }
});

// GET /api/v1/ml/sentiment/:symbol
router.get('/sentiment/:symbol', async (req, res, next) => {
  try {
    const { symbol } = req.params;
    const cacheKey = `ml:sentiment:${symbol}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return res.json({ success: true, data: cached });
    const { data } = await axios.get(`${ML_URL}/sentiment/${symbol}`, { timeout: 10_000 });
    await cacheSet(cacheKey, data, 120);
    res.json({ success: true, data });
  } catch (err) { next(err); }
});

export default router;
