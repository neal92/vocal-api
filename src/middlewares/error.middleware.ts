import { Request, Response, NextFunction } from 'express';
import config from '../config';
import { logger } from '../utils/logger';
import { AppError } from '../utils/errors';

export interface ErrorResponse {
  success: boolean;
  message: string;
  statusCode: number;
  timestamp: string;
}

export const globalErrorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (res.headersSent) {
    return next(err);
  }

  logger.error('Unhandled error caught by global error handler', err);

  if (err instanceof AppError) {
    const errorResponse: ErrorResponse = {
      success: false,
      message: err.message,
      statusCode: err.statusCode,
      timestamp: new Date().toISOString(),
    };
    res.status(err.statusCode).json(errorResponse);
    return;
  }

  // Handle multer file upload errors
  if (err.name === 'MulterError') {
    const errorResponse: ErrorResponse = {
      success: false,
      message: `File upload error: ${err.message}`,
      statusCode: 400,
      timestamp: new Date().toISOString(),
    };
    res.status(400).json(errorResponse);
    return;
  }

  // Generic error response
  const errorResponse: ErrorResponse = {
    success: false,
    message: config.app.environment === 'production' ? 'Internal server error' : err.message,
    statusCode: 500,
    timestamp: new Date().toISOString(),
  };
  res.status(500).json(errorResponse);
};

export const notFoundHandler = (req: Request, res: Response): void => {
  const errorResponse: ErrorResponse = {
    success: false,
    message: `Route not found: ${req.method} ${req.path}`,
    statusCode: 404,
    timestamp: new Date().toISOString(),
  };
  res.status(404).json(errorResponse);
};
