import { Server as HttpServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import jwt from 'jsonwebtoken';
import { logger } from './lib/logger';

let io: SocketServer;

export function initSocket(httpServer: HttpServer) {
  io = new SocketServer(httpServer, {
    cors: {
      origin: (process.env.CORS_ORIGINS || 'http://localhost:3000').split(','),
      credentials: true,
    },
  });

  // JWT handshake authentication
  io.use((socket, next) => {
    const token = socket.handshake.auth.token as string | undefined;
    if (!token) return next(new Error('Authentication required'));
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET!);
      (socket as typeof socket & { user: unknown }).user = payload;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    logger.info(`WebSocket connected: ${socket.id}`);

    // Room subscriptions for per-symbol streams
    socket.on('subscribe', (symbol: string) => {
      socket.join(`ticker:${symbol.toUpperCase()}`);
      logger.debug(`Socket ${socket.id} subscribed to ${symbol}`);
    });

    socket.on('unsubscribe', (symbol: string) => {
      socket.leave(`ticker:${symbol.toUpperCase()}`);
    });

    socket.on('disconnect', () => logger.debug(`WebSocket disconnected: ${socket.id}`));
  });

  logger.info('WebSocket server initialized');
  return io;
}

// Utility to broadcast from anywhere in the app
export function broadcast(event: string, data: unknown, room?: string) {
  if (!io) throw new Error('Socket not initialized');
  const target = room ? io.to(room) : io;
  target.emit(event, { event, data, timestamp: Date.now() });
}
