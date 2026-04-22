import express, { Express, Request, Response, NextFunction } from 'express';
import config from './config';
import { logger } from './utils/logger';
import { translationRoutes } from './routes/translation.routes';
import { globalErrorHandler, notFoundHandler } from './middlewares/error.middleware';

export const createApp = (): Express => {
  const app = express();

  // Middleware: Body parsing
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Middleware: Request logging
  app.use((req: Request, _res: Response, next: NextFunction) => {
    logger.info(`Incoming request: ${req.method} ${req.path}`);
    next();
  });

  // Health check endpoint
  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: config.app.environment,
    });
  });

  // API Routes
  app.use('/api', translationRoutes);

  // 404 Handler
  app.use(notFoundHandler);

  // Global Error Handler (must be last)
  app.use(globalErrorHandler);

  return app;
};
