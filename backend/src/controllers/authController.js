import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { sendOtpEmail } from '../config/nodemailer.js';
import { formatUserData } from '../utils/formatters.js';

const OTP_TTL_MS = 15 * 60 * 1000;

function isCrossSiteHttps(req) {
  return (
    process.env.NODE_ENV === 'production' ||
    Boolean(req.secure) ||
    req.headers['x-forwarded-proto'] === 'https'
  );
}

function signAuthCookie(req, res, userId) {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET || 'dev_secret_key', {
    expiresIn: '7d',
  });
  const secureCrossSite = isCrossSiteHttps(req);

  res.cookie('token', token, {
    httpOnly: true,
    secure: secureCrossSite,
    sameSite: secureCrossSite ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return token;
}

function generateSixDigitOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function register(req, res) {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!name || !email || password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Name, valid email, and a password of at least 6 characters are required.',
    });
  }

  try {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rowCount > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, avatar, diary_title)
       VALUES ($1, $2, $3, 'teddy', 'Dear Becoming')
       RETURNING *`,
      [name.slice(0, 80), email, passwordHash]
    );

    const user = result.rows[0];
    const token = signAuthCookie(req, res, user.id);

    return res.status(201).json({
      success: true,
      token,
      userData: formatUserData(user),
    });
  } catch (error) {
    console.error('[authController.register]', error);
    return res.status(500).json({ success: false, message: 'Could not create account.' });
  }
}

export async function login(req, res) {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = signAuthCookie(req, res, user.id);
    return res.json({
      success: true,
      token,
      userData: formatUserData(user),
    });
  } catch (error) {
    console.error('[authController.login]', error);
    return res.status(500).json({ success: false, message: 'Could not sign in.' });
  }
}

export async function logout(req, res) {
  const secureCrossSite = isCrossSiteHttps(req);
  res.clearCookie('token', {
    httpOnly: true,
    secure: secureCrossSite,
    sameSite: secureCrossSite ? 'none' : 'lax',
  });
  return res.json({ success: true, message: 'Signed out successfully.' });
}

export async function isAuthenticated(_req, res) {
  return res.json({ success: true });
}

export async function sendVerifyOtp(req, res) {
  try {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.userId]);
    const user = result.rows[0];
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    if (user.is_account_verified) {
      return res.status(400).json({ success: false, message: 'Account is already verified.' });
    }

    const otp = generateSixDigitOtp();
    const expireAt = Date.now() + OTP_TTL_MS;

    await pool.query(
      'UPDATE users SET verify_otp = $1, verify_otp_expire_at = $2, updated_at = NOW() WHERE id = $3',
      [otp, expireAt, user.id]
    );

    const delivery = await sendOtpEmail({
      to: user.email,
      subject: 'Dear Becoming — Verify Your Email',
      otp,
      text: `Your Dear Becoming verification OTP is ${otp}. It expires in 15 minutes.`,
      html: `<div style="font-family:sans-serif;padding:16px"><h2>Verify your Dear Becoming email</h2><p>Your 6-digit verification OTP is:</p><p style="font-size:24px;font-weight:700;letter-spacing:4px;color:#ec4899">${otp}</p><p>This code expires in 15 minutes.</p></div>`,
    });

    return res.json({
      success: true,
      message: delivery?.simulated
        ? 'Verification OTP generated (check backend console since SMTP is not configured).'
        : 'Verification OTP sent to your email.',
    });
  } catch (error) {
    console.error('[authController.sendVerifyOtp]', error);
    return res.status(500).json({ success: false, message: 'Could not send verification OTP.' });
  }
}

export async function verifyAccount(req, res) {
  const otp = String(req.body?.otp || '').trim();
  if (!/^\d{6}$/.test(otp)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid 6-digit OTP.' });
  }

  try {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.userId]);
    const user = result.rows[0];
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    if (!user.verify_otp || user.verify_otp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid verification OTP.' });
    }
    if (Number(user.verify_otp_expire_at || 0) < Date.now()) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    await pool.query(
      `UPDATE users
       SET is_account_verified = TRUE, verify_otp = NULL, verify_otp_expire_at = NULL, updated_at = NOW()
       WHERE id = $1`,
      [user.id]
    );

    return res.json({ success: true, message: 'Email verified successfully!' });
  } catch (error) {
    console.error('[authController.verifyAccount]', error);
    return res.status(500).json({ success: false, message: 'Email verification failed.' });
  }
}

export async function sendResetOtp(req, res) {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email) {
    return res.status(400).json({ success: false, message: 'Email is required.' });
  }

  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    if (!user) {
      return res.status(404).json({ success: false, message: 'No account found with that email.' });
    }

    const otp = generateSixDigitOtp();
    const expireAt = Date.now() + OTP_TTL_MS;

    await pool.query(
      'UPDATE users SET reset_otp = $1, reset_otp_expire_at = $2, updated_at = NOW() WHERE id = $3',
      [otp, expireAt, user.id]
    );

    const delivery = await sendOtpEmail({
      to: user.email,
      subject: 'Dear Becoming — Password Reset OTP',
      otp,
      text: `Your Dear Becoming password reset OTP is ${otp}. It expires in 15 minutes.`,
      html: `<div style="font-family:sans-serif;padding:16px"><h2>Reset your Dear Becoming password</h2><p>Your 6-digit password reset OTP is:</p><p style="font-size:24px;font-weight:700;letter-spacing:4px;color:#ec4899">${otp}</p><p>This code expires in 15 minutes.</p></div>`,
    });

    return res.json({
      success: true,
      message: delivery?.simulated
        ? 'Reset OTP generated (check backend console since SMTP is not configured).'
        : 'Password reset OTP sent to your email.',
    });
  } catch (error) {
    console.error('[authController.sendResetOtp]', error);
    return res.status(500).json({ success: false, message: 'Could not send reset OTP.' });
  }
}

export async function resetPassword(req, res) {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const otp = String(req.body?.otp || '').trim();
  const newPassword = String(req.body?.newPassword || '');

  if (!email || !/^\d{6}$/.test(otp) || newPassword.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Valid email, 6-digit OTP, and password (min 6 chars) are required.',
    });
  }

  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    if (!user.reset_otp || user.reset_otp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP.' });
    }
    if (Number(user.reset_otp_expire_at || 0) < Date.now()) {
      return res.status(400).json({ success: false, message: 'OTP has expired.' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await pool.query(
      `UPDATE users
       SET password_hash = $1, reset_otp = NULL, reset_otp_expire_at = NULL, updated_at = NOW()
       WHERE id = $2`,
      [passwordHash, user.id]
    );

    return res.json({ success: true, message: 'Password updated successfully!' });
  } catch (error) {
    console.error('[authController.resetPassword]', error);
    return res.status(500).json({ success: false, message: 'Could not reset password.' });
  }
}
