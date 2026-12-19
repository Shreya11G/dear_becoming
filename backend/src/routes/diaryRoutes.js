import express from 'express';
import { getDiaryEntries, saveDiaryEntry } from '../controllers/diaryController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);
router.get('/', getDiaryEntries);
router.put('/:dateKey', saveDiaryEntry);

export default router;
