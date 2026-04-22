import config from './config';
import { createApp } from './app';
import { logger } from './utils/logger';
import { disconnectPrisma } from './services/db.service';

const app = createApp();
const PORT = config.app.port;

const server = app.listen(PORT, () => {
  logger.info(`✅ Server started successfully`, {
    port: PORT,
    environment: config.app.environment,
    url: `http://localhost:${PORT}`,
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(async () => {
    await disconnectPrisma();
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(async () => {
    await disconnectPrisma();
    logger.info('Server closed');
    process.exit(0);
  });
});

// Unhandled rejection
process.on('unhandledRejection', (reason: unknown) => {
  logger.error('Unhandled Rejection', reason);
  process.exit(1);
});

// Uncaught exception
process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception', error);
  process.exit(1);
});

export default server;
