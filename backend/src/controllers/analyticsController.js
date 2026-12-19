import { pool } from '../config/db.js';

function formatBadge(row) {
  return {
    id: row.id,
    badgeKey: row.badge_key,
    badgeType: row.badge_type,
    label: row.label,
    year: Number(row.year),
    month: row.month === null || row.month === undefined ? null : Number(row.month),
    unlockedAt: row.unlocked_at ? new Date(row.unlocked_at).toISOString() : undefined,
  };
}

export async function getCompletionsByYear(req, res) {
  const year = String(req.query?.year || new Date().getFullYear()).trim();
  if (!/^\d{4}$/.test(year)) {
    return res.status(400).json({ success: false, message: 'Valid 4-digit year is required.' });
  }

  try {
    const result = await pool.query(
      `SELECT date_key, task_id
       FROM task_completions
       WHERE user_id = $1 AND date_key LIKE $2
       ORDER BY date_key ASC`,
      [req.userId, `${year}-%`]
    );

    const completions = {};
    for (const row of result.rows) {
      if (!completions[row.date_key]) {
        completions[row.date_key] = [];
      }
      completions[row.date_key].push(row.task_id);
    }

    return res.json({ success: true, completions });
  } catch (error) {
    console.error('[analyticsController.getCompletionsByYear]', error);
    return res.status(500).json({ success: false, message: 'Failed to load completions.' });
  }
}

export async function getBadges(req, res) {
  try {
    const result = await pool.query(
      `SELECT * FROM streak_badges
       WHERE user_id = $1
       ORDER BY year DESC, month DESC NULLS FIRST, unlocked_at DESC`,
      [req.userId]
    );
    return res.json({
      success: true,
      badges: result.rows.map(formatBadge),
    });
  } catch (error) {
    console.error('[analyticsController.getBadges]', error);
    return res.status(500).json({ success: false, message: 'Failed to load streak badges.' });
  }
}

export async function unlockBadges(req, res) {
  const incoming = Array.isArray(req.body?.badges) ? req.body.badges : [];
  if (incoming.length === 0) {
    return res.json({ success: true, badges: [] });
  }

  try {
    const inserted = [];
    for (const item of incoming) {
      const badgeKey = String(item?.badgeKey || '').trim().slice(0, 32);
      const badgeType = item?.badgeType === 'yearly' ? 'yearly' : item?.badgeType === 'monthly' ? 'monthly' : null;
      const label = String(item?.label || '').trim().slice(0, 40);
      const year = Number(item?.year);
      const month =
        badgeType === 'monthly' && Number.isInteger(Number(item?.month))
          ? Number(item.month)
          : null;

      if (!badgeKey || !badgeType || !label || !Number.isInteger(year)) {
        continue;
      }
      if (badgeType === 'monthly' && (month === null || month < 0 || month > 11)) {
        continue;
      }

      const result = await pool.query(
        `INSERT INTO streak_badges (user_id, badge_key, badge_type, label, year, month)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (user_id, badge_key) DO NOTHING
         RETURNING *`,
        [req.userId, badgeKey, badgeType, label, year, month]
      );
      if (result.rows[0]) {
        inserted.push(formatBadge(result.rows[0]));
      }
    }

    const allRes = await pool.query(
      `SELECT * FROM streak_badges
       WHERE user_id = $1
       ORDER BY year DESC, month DESC NULLS FIRST, unlocked_at DESC`,
      [req.userId]
    );

    return res.json({
      success: true,
      newlyUnlocked: inserted,
      badges: allRes.rows.map(formatBadge),
    });
  } catch (error) {
    console.error('[analyticsController.unlockBadges]', error);
    return res.status(500).json({ success: false, message: 'Failed to save streak badges.' });
  }
}
