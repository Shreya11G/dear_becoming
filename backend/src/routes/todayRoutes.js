import express from 'express';
import { toggleCompletion } from '../controllers/todayController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/toggle', authMiddleware, toggleCompletion);

export default router;
