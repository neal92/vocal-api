import { Router, Request, Response, NextFunction } from 'express';
import { translationController } from '../controllers/translation.controller';
import { uploadAudioMiddleware } from '../middlewares/upload.middleware';

const router = Router();

/**
 * POST /api/translate-audio
 * Translate audio file (speech-to-text -> translation -> text-to-speech)
 */
router.post(
  '/translate-audio',
  uploadAudioMiddleware,
  (req: Request, res: Response, next: NextFunction) => {
    translationController.translateAudio(req as any, res, next);
  },
);

/**
 * GET /api/translations
 * Get translation history (paginated)
 * Query params: limit (default 10), offset (default 0)
 */
router.get('/translations', (req: Request, res: Response, next: NextFunction) => {
  translationController.getTranslationHistory(req, res, next);
});

/**
 * GET /api/translations/:id
 * Get a specific translation by ID
 */
router.get('/translations/:id', (req: Request, res: Response, next: NextFunction) => {
  translationController.getTranslation(req, res, next);
});

/**
 * DELETE /api/translations/:id
 * Delete a translation by ID
 */
router.delete('/translations/:id', (req: Request, res: Response, next: NextFunction) => {
  translationController.deleteTranslation(req, res, next);
});

/**
 * GET /api/stats
 * Get translation statistics
 */
router.get('/stats', (req: Request, res: Response, next: NextFunction) => {
  translationController.getStats(req, res, next);
});

export const translationRoutes = router;
