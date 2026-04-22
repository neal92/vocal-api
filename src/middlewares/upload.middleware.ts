import multer from 'multer';
import config from '../config';
import { logger } from '../utils/logger';

const storage = multer.memoryStorage();

const fileFilter = (_req: unknown, file: Express.Multer.File, cb: multer.FileFilterCallback): void => {
  logger.debug('Filtering upload file', {
    fieldname: file.fieldname,
    mimetype: file.mimetype,
  });

  if (!config.upload.allowedMimeTypes.includes(file.mimetype)) {
    return cb(new Error(`Invalid file type: ${file.mimetype}`));
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.upload.maxFileSize,
  },
});

export const uploadAudioMiddleware = upload.single('audio');
