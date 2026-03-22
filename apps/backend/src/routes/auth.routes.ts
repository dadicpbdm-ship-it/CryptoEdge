import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET!;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// POST /api/v1/auth/register
router.post(
  '/register',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }),
    body('username').trim().isLength({ min: 3, max: 30 }),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, error: 'Validation failed', data: errors.array() });
      }
      const { email, password, username } = req.body as { email: string; password: string; username: string };
      const existing = await prisma.user.findFirst({ where: { OR: [{ email }, { username }] } });
      if (existing) throw new AppError('Email or username already in use', 409);
      const passwordHash = await bcrypt.hash(password, 12);
      const user = await prisma.user.create({ data: { email, username, passwordHash, role: 'trader' } });
      const token = jwt.sign({ sub: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions);
      res.status(201).json({ success: true, data: { user: { id: user.id, email: user.email, username: user.username, role: user.role }, accessToken: token } });
    } catch (err) { next(err); }
  }
);

// POST /api/v1/auth/login
router.post(
  '/login',
  [body('email').isEmail().normalizeEmail(), body('password').exists()],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ success: false, error: 'Validation failed' });
      const { email, password } = req.body as { email: string; password: string };
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        throw new AppError('Invalid email or password', 401);
      }
      const token = jwt.sign({ sub: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions);
      res.json({ success: true, data: { user: { id: user.id, email: user.email, username: user.username, role: user.role }, accessToken: token } });
    } catch (err) { next(err); }
  }
);

export default router;
