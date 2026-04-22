import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

let prisma: PrismaClient;

export const getPrismaClient = (): PrismaClient => {
  if (!prisma) {
    prisma = new PrismaClient();

    prisma.$connect()
      .then(() => {
        logger.info('✅ Database connected successfully');
      })
      .catch((error: Error) => {
        logger.error('❌ Database connection failed', error);
        process.exit(1);
      });
  }

  return prisma;
};

export const disconnectPrisma = async (): Promise<void> => {
  if (prisma) {
    await prisma.$disconnect();
    logger.info('Database disconnected');
  }
};
