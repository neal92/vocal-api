import { logger } from '../utils/logger';
import { getPrismaClient } from './db.service';

export interface CreateTranslationInput {
  audioFileName: string;
  audioFileSize: number;
  sourceLanguage: string;
  targetLanguage: string;
  originalText: string;
  translatedText: string;
  audioBase64: string;
  processingTime: number;
}

export interface TranslationRecord {
  id: string;
  audioFileName: string;
  audioFileSize: number;
  sourceLanguage: string;
  targetLanguage: string;
  originalText: string;
  translatedText: string;
  audioBase64: string;
  processingTime: number;
  createdAt: Date;
}

class TranslationDBService {
  private prisma = getPrismaClient();

  public async saveTranslation(input: CreateTranslationInput): Promise<TranslationRecord> {
    try {
      logger.debug('Saving translation to database', {
        fileName: input.audioFileName,
        languages: `${input.sourceLanguage} → ${input.targetLanguage}`,
      });

      const translation = await this.prisma.translation.create({
        data: {
          audioFileName: input.audioFileName,
          audioFileSize: input.audioFileSize,
          sourceLanguage: input.sourceLanguage,
          targetLanguage: input.targetLanguage,
          originalText: input.originalText,
          translatedText: input.translatedText,
          audioBase64: input.audioBase64,
          processingTime: input.processingTime,
          audioBase64Url: `data:audio/mpeg;base64,${input.audioBase64.substring(0, 100)}...`,
        },
      });

      logger.info('Translation saved to database', { id: translation.id });

      return {
        id: translation.id,
        audioFileName: translation.audioFileName,
        audioFileSize: translation.audioFileSize,
        sourceLanguage: translation.sourceLanguage,
        targetLanguage: translation.targetLanguage,
        originalText: translation.originalText,
        translatedText: translation.translatedText,
        audioBase64: translation.audioBase64,
        processingTime: translation.processingTime,
        createdAt: translation.createdAt,
      };
    } catch (error: unknown) {
      logger.error('Failed to save translation to database', error);
      throw error;
    }
  }

  public async getTranslationHistory(limit = 10, offset = 0): Promise<TranslationRecord[]> {
    try {
      logger.debug('Fetching translation history', { limit, offset });

      const translations = await this.prisma.translation.findMany({
        take: limit,
        skip: offset,
        orderBy: {
          createdAt: 'desc',
        },
      });

      return translations.map((t) => ({
        id: t.id,
        audioFileName: t.audioFileName,
        audioFileSize: t.audioFileSize,
        sourceLanguage: t.sourceLanguage,
        targetLanguage: t.targetLanguage,
        originalText: t.originalText,
        translatedText: t.translatedText,
        audioBase64: t.audioBase64,
        processingTime: t.processingTime,
        createdAt: t.createdAt,
      }));
    } catch (error: unknown) {
      logger.error('Failed to fetch translation history', error);
      throw error;
    }
  }

  public async getTranslationById(id: string): Promise<TranslationRecord | null> {
    try {
      logger.debug('Fetching translation by ID', { id });

      const translation = await this.prisma.translation.findUnique({
        where: { id },
      });

      if (!translation) {
        return null;
      }

      return {
        id: translation.id,
        audioFileName: translation.audioFileName,
        audioFileSize: translation.audioFileSize,
        sourceLanguage: translation.sourceLanguage,
        targetLanguage: translation.targetLanguage,
        originalText: translation.originalText,
        translatedText: translation.translatedText,
        audioBase64: translation.audioBase64,
        processingTime: translation.processingTime,
        createdAt: translation.createdAt,
      };
    } catch (error: unknown) {
      logger.error('Failed to fetch translation by ID', error);
      throw error;
    }
  }

  public async deleteTranslation(id: string): Promise<boolean> {
    try {
      logger.debug('Deleting translation', { id });

      await this.prisma.translation.delete({
        where: { id },
      });

      logger.info('Translation deleted', { id });
      return true;
    } catch (error: unknown) {
      logger.error('Failed to delete translation', error);
      return false;
    }
  }

  public async getTranslationStats(): Promise<{
    totalTranslations: number;
    totalAudioSize: number;
    averageProcessingTime: number;
  }> {
    try {
      const result = await this.prisma.translation.aggregate({
        _count: true,
        _sum: {
          audioFileSize: true,
          processingTime: true,
        },
      });

      const total = result._count || 0;
      const totalSize = result._sum?.audioFileSize || 0;
      const totalTime = result._sum?.processingTime || 0;

      return {
        totalTranslations: total,
        totalAudioSize: totalSize,
        averageProcessingTime: total > 0 ? totalTime / total : 0,
      };
    } catch (error: unknown) {
      logger.error('Failed to fetch translation stats', error);
      throw error;
    }
  }
}

export const translationDBService = new TranslationDBService();
