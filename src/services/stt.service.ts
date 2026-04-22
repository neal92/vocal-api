import axios from 'axios';
import FormData from 'form-data';
import config from '../config';
import { logger } from '../utils/logger';
import { ExternalAPIError } from '../utils/errors';

export interface STTResponse {
  text: string;
  language?: string;
  duration?: number;
}

class SpeechToTextService {
  private apiKey: string;
  private baseUrl: string;
  private model: string;

  constructor() {
    this.apiKey = config.apis.openai.apiKey;
    this.baseUrl = config.apis.openai.baseUrl;
    this.model = config.apis.openai.model;
  }

  public async transcribeAudio(fileBuffer: Buffer, fileName: string): Promise<STTResponse> {
    if (!this.apiKey) {
      throw new ExternalAPIError('OpenAI API key is not configured', 500);
    }

    try {
      logger.debug('Starting audio transcription', { fileName });

      const formData = new FormData();
      formData.append('file', fileBuffer, fileName);
      formData.append('model', this.model);
      formData.append('language', 'en');

      const response = await axios.post(`${this.baseUrl}/audio/transcriptions`, formData, {
        headers: {
          ...formData.getHeaders(),
          Authorization: `Bearer ${this.apiKey}`,
        },
        timeout: 60000,
      });

      const transcribedText = response.data.text;
      logger.info('Audio transcription completed', { textLength: transcribedText.length });

      return {
        text: transcribedText,
        language: 'en',
      };
    } catch (error: unknown) {
      logger.error('Audio transcription failed', error);
      
      if (axios.isAxiosError(error)) {
        const message = `Whisper API error: ${error.response?.data?.error?.message || error.message}`;
        throw new ExternalAPIError(message, error.response?.status || 502);
      }

      throw new ExternalAPIError('Audio transcription failed', 500);
    }
  }
}

export const speechToTextService = new SpeechToTextService();
