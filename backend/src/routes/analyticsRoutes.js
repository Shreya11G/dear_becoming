import express from 'express';
import {
  getBadges,
  getCompletionsByYear,
  unlockBadges,
} from '../controllers/analyticsController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);
router.get('/completions', getCompletionsByYear);
router.get('/badges', getBadges);
router.post('/badges', unlockBadges);

export default router;
