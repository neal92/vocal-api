import { Request, Response, NextFunction } from 'express';
import { speechToTextService } from '../services/stt.service';
import { translationService } from '../services/translation.service';
import { textToSpeechService } from '../services/tts.service';
import { translationDBService } from '../services/translationDB.service';
import {
  validateAudioFile,
  validateTargetLanguage,
  sanitizeFileName,
} from '../utils/validation';
import { logger } from '../utils/logger';
import config from '../config';

export interface TranslateAudioRequest extends Request {
  file?: Express.Multer.File;
}

export interface TranslateAudioResponse {
  originalText: string;
  translatedText: string;
  audioUrl: string;
}

class TranslationController {
  public async translateAudio(
    req: TranslateAudioRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const startTime = Date.now();
      logger.info('Received audio translation request');

      // Validate audio file
      validateAudioFile(req.file, config.upload.allowedMimeTypes);

      // Validate target language
      const targetLanguage = validateTargetLanguage(
        req.body.targetLanguage,
        config.translation.targetLanguage,
      );

      const sourceLanguage = config.translation.sourceLanguage;
      const audioBuffer = req.file!.buffer;
      const fileName = sanitizeFileName(req.file!.originalname); // Sanitize filename
      const fileSize = req.file!.size;

      // Step 1: Speech-to-Text
      logger.info('Step 1: Converting speech to text');
      const sttResponse = await speechToTextService.transcribeAudio(audioBuffer, fileName);
      const originalText = sttResponse.text;
      logger.info('Step 1 completed', { textLength: originalText.length });

      // Step 2: Translate
      logger.info('Step 2: Translating text');
      const translationResponse = await translationService.translateText(
        originalText,
        sourceLanguage,
        targetLanguage,
      );
      const translatedText = translationResponse.text;
      logger.info('Step 2 completed', { textLength: translatedText.length });

      // Step 3: Text-to-Speech
      logger.info('Step 3: Converting text to speech');
      const ttsResponse = await textToSpeechService.generateSpeech(translatedText);
      const audioBase64 = ttsResponse.audioBuffer.toString('base64');
      const audioUrl = `data:${ttsResponse.audioFormat};base64,${audioBase64}`;
      logger.info('Step 3 completed');

      // Step 4: Save to database
      const processingTime = Date.now() - startTime;
      logger.info('Step 4: Saving to database');
      await translationDBService.saveTranslation({
        audioFileName: fileName,
        audioFileSize: fileSize,
        sourceLanguage,
        targetLanguage,
        originalText,
        translatedText,
        audioBase64,
        processingTime,
      });
      logger.info('Step 4 completed');

      // Return response
      const response: TranslateAudioResponse = {
        originalText,
        translatedText,
        audioUrl,
      };

      logger.info('Audio translation completed successfully', { processingTime });
      res.status(200).json(response);
    } catch (error: unknown) {
      logger.error('Audio translation failed', error);
      next(error);
    }
  }

  public async getTranslationHistory(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const limit = Math.min(parseInt(req.query.limit as string, 10) || 10, 100);
      const offset = parseInt(req.query.offset as string, 10) || 0;

      logger.debug('Fetching translation history', { limit, offset });

      const translations = await translationDBService.getTranslationHistory(limit, offset);

      res.status(200).json({
        success: true,
        data: translations,
        pagination: {
          limit,
          offset,
          count: translations.length,
        },
      });
    } catch (error: unknown) {
      logger.error('Failed to fetch translation history', error);
      next(error);
    }
  }

  public async getTranslation(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { id } = req.params;

      logger.debug('Fetching translation', { id });

      const translation = await translationDBService.getTranslationById(id);

      if (!translation) {
        res.status(404).json({
          success: false,
          message: 'Translation not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: translation,
      });
    } catch (error: unknown) {
      logger.error('Failed to fetch translation', error);
      next(error);
    }
  }

  public async deleteTranslation(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { id } = req.params;

      logger.debug('Deleting translation', { id });

      const deleted = await translationDBService.deleteTranslation(id);

      if (!deleted) {
        res.status(404).json({
          success: false,
          message: 'Translation not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Translation deleted successfully',
      });
    } catch (error: unknown) {
      logger.error('Failed to delete translation', error);
      next(error);
    }
  }

  public async getStats(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      logger.debug('Fetching translation statistics');

      const stats = await translationDBService.getTranslationStats();

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error: unknown) {
      logger.error('Failed to fetch statistics', error);
      next(error);
    }
  }

  public async healthCheck(_req: Request, res: Response): Promise<void> {
    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: config.app.environment,
    });
  }
}

export const translationController = new TranslationController();
