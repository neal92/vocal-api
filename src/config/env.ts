import dotenv from 'dotenv';

dotenv.config();

interface EnvConfig {
  PORT: number;
  NODE_ENV: string;
  OPENAI_API_KEY: string;
  DEEPL_API_KEY: string;
  ELEVENLABS_API_KEY: string;
  ELEVENLABS_VOICE_ID: string;
  MAX_FILE_SIZE: number;
  ALLOWED_AUDIO_TYPES: string[];
  SOURCE_LANGUAGE: string;
  TARGET_LANGUAGE: string;
}

const getEnv = (): EnvConfig => {
  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  const maxFileSize = process.env.MAX_FILE_SIZE ? parseInt(process.env.MAX_FILE_SIZE, 10) : 10 * 1024 * 1024;
  const allowedTypes = process.env.ALLOWED_AUDIO_TYPES
    ? process.env.ALLOWED_AUDIO_TYPES.split(',')
    : ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/aac'];

  const config: EnvConfig = {
    PORT: port,
    NODE_ENV: process.env.NODE_ENV || 'development',
    OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
    DEEPL_API_KEY: process.env.DEEPL_API_KEY || '',
    ELEVENLABS_API_KEY: process.env.ELEVENLABS_API_KEY || '',
    ELEVENLABS_VOICE_ID: process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM',
    MAX_FILE_SIZE: maxFileSize,
    ALLOWED_AUDIO_TYPES: allowedTypes,
    SOURCE_LANGUAGE: process.env.SOURCE_LANGUAGE || 'EN',
    TARGET_LANGUAGE: process.env.TARGET_LANGUAGE || 'FR',
  };

  validateEnv(config);
  return config;
};

const validateEnv = (config: EnvConfig): void => {
  const requiredKeys = ['OPENAI_API_KEY', 'DEEPL_API_KEY', 'ELEVENLABS_API_KEY'];
  const missingKeys = requiredKeys.filter((key) => !config[key as keyof EnvConfig]);

  if (missingKeys.length > 0) {
    console.warn(`⚠️  Missing environment variables: ${missingKeys.join(', ')}`);
  }
};

export default getEnv();
