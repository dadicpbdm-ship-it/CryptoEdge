import 'dotenv/config';
import app from './app';
import { createServer } from 'http';
import { initSocket } from './socket';
import { logger } from './lib/logger';
import { connectRedis } from './lib/redis';
import { prisma } from './lib/prisma';

const PORT = parseInt(process.env.BACKEND_PORT || '4000', 10);

async function bootstrap() {
  // Verify DB connection
  await prisma.$connect();
  logger.info('✅ PostgreSQL connected via Prisma');

  // Connect Redis
  await connectRedis();

  // HTTP + WebSocket server
  const httpServer = createServer(app);
  initSocket(httpServer);

  httpServer.listen(PORT, () => {
    logger.info(`🚀 Backend listening on http://0.0.0.0:${PORT}`);
    logger.info(`📡 WebSocket server ready`);
    logger.info(`🌍 Environment: ${process.env.NODE_ENV}`);
  });
}

bootstrap().catch((err) => {
  logger.error('Fatal error during startup', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received — shutting down gracefully');
  await prisma.$disconnect();
  process.exit(0);
});
