import env from './env';

export const config = {
  app: {
    port: env.PORT,
    environment: env.NODE_ENV,
  },
  apis: {
    openai: {
      apiKey: env.OPENAI_API_KEY,
      baseUrl: 'https://api.openai.com/v1',
      model: 'whisper-1',
    },
    deepl: {
      apiKey: env.DEEPL_API_KEY,
      baseUrl: 'https://api.deepl.com/v1',
      freeBaseUrl: 'https://api-free.deepl.com/v1',
    },
    elevenLabs: {
      apiKey: env.ELEVENLABS_API_KEY,
      baseUrl: 'https://api.elevenlabs.io/v1',
      voiceId: env.ELEVENLABS_VOICE_ID,
    },
  },
  upload: {
    maxFileSize: env.MAX_FILE_SIZE,
    allowedMimeTypes: env.ALLOWED_AUDIO_TYPES,
    uploadDir: './uploads',
  },
  translation: {
    sourceLanguage: env.SOURCE_LANGUAGE,
    targetLanguage: env.TARGET_LANGUAGE,
  },
};

export default config;
