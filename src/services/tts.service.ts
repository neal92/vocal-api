import axios from 'axios';
import config from '../config';
import { logger } from '../utils/logger';
import { ExternalAPIError } from '../utils/errors';

export interface TTSResponse {
  audioBuffer: Buffer;
  audioFormat: string;
}

class TextToSpeechService {
  private apiKey: string;
  private baseUrl: string;
  private voiceId: string;

  constructor() {
    this.apiKey = config.apis.elevenLabs.apiKey;
    this.baseUrl = config.apis.elevenLabs.baseUrl;
    this.voiceId = config.apis.elevenLabs.voiceId;
  }

  public async generateSpeech(text: string, voiceId?: string): Promise<TTSResponse> {
    if (!this.apiKey) {
      throw new ExternalAPIError('ElevenLabs API key is not configured', 500);
    }

    if (!text || text.trim().length === 0) {
      throw new Error('Text to convert cannot be empty');
    }

    const voice = voiceId || this.voiceId;

    try {
      logger.debug('Starting text-to-speech conversion', {
        textLength: text.length,
        voiceId: voice,
      });

      const response = await axios.post(
        `${this.baseUrl}/text-to-speech/${voice}`,
        {
          text,
          model_id: 'eleven_monolingual_v1',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
          },
        },
        {
          headers: {
            'xi-api-key': this.apiKey,
            'Content-Type': 'application/json',
          },
          responseType: 'arraybuffer',
          timeout: 60000,
        },
      );

      const audioBuffer = Buffer.from(response.data);
      logger.info('Text-to-speech conversion completed', {
        audioSize: audioBuffer.length,
      });

      return {
        audioBuffer,
        audioFormat: 'audio/mpeg',
      };
    } catch (error: unknown) {
      logger.error('Text-to-speech conversion failed', error);

      if (axios.isAxiosError(error)) {
        const message = `ElevenLabs API error: ${error.response?.data?.detail?.message || error.message}`;
        throw new ExternalAPIError(message, error.response?.status || 502);
      }

      throw new ExternalAPIError('Text-to-speech conversion failed', 500);
    }
  }
}

export const textToSpeechService = new TextToSpeechService();
