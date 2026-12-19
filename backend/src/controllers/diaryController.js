import { pool } from '../config/db.js';
import { formatDiaryEntry } from '../utils/formatters.js';

const VALID_MOODS = new Set(['happy', 'grateful', 'calm', 'productive', 'tired', 'low', '']);

export async function getDiaryEntries(req, res) {
  const year = req.query?.year ? String(req.query.year).trim() : null;
  if (year && !/^\d{4}$/.test(year)) {
    return res.status(400).json({ success: false, message: 'Invalid year filter.' });
  }

  try {
    const result = year
      ? await pool.query(
          'SELECT * FROM diary_entries WHERE user_id = $1 AND date_key LIKE $2',
          [req.userId, `${year}-%`]
        )
      : await pool.query('SELECT * FROM diary_entries WHERE user_id = $1', [req.userId]);

    const diary = {};
    for (const row of result.rows) {
      diary[row.date_key] = formatDiaryEntry(row);
    }

    return res.json({ success: true, diary });
  } catch (error) {
    console.error('[diaryController.getDiaryEntries]', error);
    return res.status(500).json({ success: false, message: 'Failed to load diary entries.' });
  }
}

export async function saveDiaryEntry(req, res) {
  const { dateKey } = req.params;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey || '')) {
    return res.status(400).json({ success: false, message: 'Valid YYYY-MM-DD dateKey required.' });
  }

  const mood = VALID_MOODS.has(req.body?.mood) ? req.body.mood : '';
  const gratitude = String(req.body?.gratitude || '');
  const highlight = String(req.body?.highlight || '');
  const content = String(req.body?.content || '');

  const hasContent = Boolean(
    mood || gratitude.trim() || highlight.trim() || content.trim()
  );

  try {
    if (!hasContent) {
      await pool.query(
        'DELETE FROM diary_entries WHERE user_id = $1 AND date_key = $2',
        [req.userId, dateKey]
      );
      return res.json({ success: true });
    }

    const result = await pool.query(
      `INSERT INTO diary_entries (user_id, date_key, mood, gratitude, highlight, content, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       ON CONFLICT (user_id, date_key)
       DO UPDATE SET
         mood = EXCLUDED.mood,
         gratitude = EXCLUDED.gratitude,
         highlight = EXCLUDED.highlight,
         content = EXCLUDED.content,
         updated_at = NOW()
       RETURNING *`,
      [req.userId, dateKey, mood, gratitude, highlight, content]
    );

    return res.json({
      success: true,
      entry: formatDiaryEntry(result.rows[0]),
    });
  } catch (error) {
    console.error('[diaryController.saveDiaryEntry]', error);
    return res.status(500).json({ success: false, message: 'Could not save diary entry.' });
  }
}
