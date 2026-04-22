import { ValidationError } from './errors';

export const validateAudioFile = (file: Express.Multer.File | undefined, allowedMimes: string[]): void => {
  if (!file) {
    throw new ValidationError('No audio file provided');
  }

  if (!file.mimetype || !allowedMimes.includes(file.mimetype)) {
    throw new ValidationError(
      `Invalid file type. Allowed: MP3, WAV, OGG, AAC, MP4, WebM. Received: ${file.mimetype}`,
    );
  }

  if (file.size === 0) {
    throw new ValidationError('Audio file is empty');
  }
};

/**
 * Sanitize filename - remove invalid characters for filesystem
 * Keeps alphanumeric, hyphens, underscores, dots
 * Converts spaces to underscores
 */
export const sanitizeFileName = (fileName: string): string => {
  if (!fileName) {
    return `recording-${Date.now()}.webm`;
  }

  // Remove invalid filesystem characters: < > : " / \ | ? * and control characters
  let sanitized = fileName
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '')
    .replace(/\s+/g, '_') // Replace spaces with underscores
    .trim();

  // Remove dots at start/end (reserved in some systems)
  sanitized = sanitized.replace(/^\.+|\.+$/g, '');

  // Keep only filename, remove directory paths if any
  sanitized = sanitized.split(/[/\\]/).pop() || '';

  if (!sanitized) {
    sanitized = `recording-${Date.now()}`;
  }

  // Add extension if missing
  if (!sanitized.match(/\.(webm|mp4|mp3|wav|ogg|aac)$/i)) {
    sanitized += '.webm';
  }

  return sanitized;
};

export const validateLanguageCode = (language: string): void => {
  const validCodes = ['EN', 'FR', 'DE', 'ES', 'IT', 'PT', 'NL', 'PL', 'RU', 'ZH', 'JA', 'KO'];
  if (!validCodes.includes(language.toUpperCase())) {
    throw new ValidationError(`Invalid language code: ${language}`);
  }
};

export const validateTargetLanguage = (language: string | undefined, defaultLanguage: string): string => {
  const targetLang = language ? language.toUpperCase() : defaultLanguage;
  validateLanguageCode(targetLang);
  return targetLang;
};
