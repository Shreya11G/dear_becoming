import express from 'express';
import { getUserData, updateProfile } from '../controllers/userController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/data', authMiddleware, getUserData);
router.patch('/profile', authMiddleware, updateProfile);

export default router;
