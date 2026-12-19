import { pool } from '../config/db.js';
import { formatUserData } from '../utils/formatters.js';

const ALLOWED_AVATARS = new Set([
  'teddy',
  'blossom',
  'star',
  'bunny',
  'kitty',
  'butterfly',
  'strawberry',
  'bow',
]);

export async function getUserData(req, res) {
  try {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.userId]);
    const user = result.rows[0];
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    return res.json({ success: true, userData: formatUserData(user) });
  } catch (error) {
    console.error('[userController.getUserData]', error);
    return res.status(500).json({ success: false, message: 'Failed to load profile.' });
  }
}

export async function updateProfile(req, res) {
  try {
    const existingResult = await pool.query('SELECT * FROM users WHERE id = $1', [req.userId]);
    const existing = existingResult.rows[0];
    if (!existing) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    let nextName = existing.name;
    if (req.body?.name !== undefined) {
      const trimmed = String(req.body.name).trim();
      if (!trimmed) {
        return res.status(400).json({ success: false, message: 'Display name cannot be empty.' });
      }
      nextName = trimmed.slice(0, 80);
    }

    let nextAvatar = existing.avatar;
    if (req.body?.avatar !== undefined) {
      const val = String(req.body.avatar);
      if (ALLOWED_AVATARS.has(val) || val.startsWith('data:image/')) {
        nextAvatar = val;
      } else {
        return res.status(400).json({ success: false, message: 'Invalid avatar selection.' });
      }
    }

    let nextCustomPhoto = existing.custom_photo;
    if (req.body?.customPhoto !== undefined) {
      nextCustomPhoto = req.body.customPhoto === null ? null : String(req.body.customPhoto);
    }

    let nextDiaryTitle = existing.diary_title;
    if (req.body?.diaryTitle !== undefined) {
      const trimmedTitle = String(req.body.diaryTitle).trim();
      nextDiaryTitle = (trimmedTitle || 'Dear Becoming').slice(0, 60);
    }

    const updated = await pool.query(
      `UPDATE users
       SET name = $1, avatar = $2, custom_photo = $3, diary_title = $4, updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [nextName, nextAvatar, nextCustomPhoto, nextDiaryTitle, req.userId]
    );

    return res.json({
      success: true,
      userData: formatUserData(updated.rows[0]),
    });
  } catch (error) {
    console.error('[userController.updateProfile]', error);
    return res.status(500).json({ success: false, message: 'Could not update profile.' });
  }
}
