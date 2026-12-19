import express from 'express';
import {
  isAuthenticated,
  login,
  logout,
  register,
  resetPassword,
  sendResetOtp,
  sendVerifyOtp,
  verifyAccount,
} from '../controllers/authController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/is-auth', authMiddleware, isAuthenticated);
router.post('/send-verify-otp', authMiddleware, sendVerifyOtp);
router.post('/verify-account', authMiddleware, verifyAccount);
router.post('/send-reset-otp', sendResetOtp);
router.post('/reset-password', resetPassword);

export default router;
