import axios from 'axios';
import config from '../config';
import { logger } from '../utils/logger';
import { ExternalAPIError } from '../utils/errors';

export interface TranslationResponse {
  text: string;
  sourceLanguage: string;
  targetLanguage: string;
}

class TranslationService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = config.apis.deepl.apiKey;
    this.baseUrl = config.apis.deepl.baseUrl;
  }

  public async translateText(
    text: string,
    sourceLang: string,
    targetLang: string,
  ): Promise<TranslationResponse> {
    if (!this.apiKey) {
      throw new ExternalAPIError('DeepL API key is not configured', 500);
    }

    if (!text || text.trim().length === 0) {
      throw new Error('Text to translate cannot be empty');
    }

    try {
      logger.debug('Starting text translation', {
        sourceLang,
        targetLang,
        textLength: text.length,
      });

      const response = await axios.post(
        `${this.baseUrl}/translate`,
        {
          text: [text],
          source_lang: sourceLang,
          target_lang: targetLang,
        },
        {
          headers: {
            Authorization: `DeepL-Auth-Key ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 30000,
        },
      );

      const translatedText = response.data.translations[0].text;
      logger.info('Text translation completed', {
        sourceLang,
        targetLang,
        translatedLength: translatedText.length,
      });

      return {
        text: translatedText,
        sourceLanguage: sourceLang,
        targetLanguage: targetLang,
      };
    } catch (error: unknown) {
      logger.error('Text translation failed', error);

      if (axios.isAxiosError(error)) {
        const message = `DeepL API error: ${error.response?.data?.message || error.message}`;
        throw new ExternalAPIError(message, error.response?.status || 502);
      }

      throw new ExternalAPIError('Text translation failed', 500);
    }
  }
}

export const translationService = new TranslationService();
