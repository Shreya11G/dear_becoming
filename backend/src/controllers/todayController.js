import { pool } from '../config/db.js';

export async function toggleCompletion(req, res) {
  const dateKey = String(req.body?.dateKey || '').trim();
  const taskId = String(req.body?.taskId || '').trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !taskId) {
    return res.status(400).json({ success: false, message: 'Valid dateKey and taskId are required.' });
  }

  try {
    const taskCheck = await pool.query(
      'SELECT id FROM scheduled_tasks WHERE id = $1 AND user_id = $2',
      [taskId, req.userId]
    );
    if (taskCheck.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const existing = await pool.query(
      'SELECT 1 FROM task_completions WHERE user_id = $1 AND date_key = $2 AND task_id = $3',
      [req.userId, dateKey, taskId]
    );

    if (existing.rowCount > 0) {
      await pool.query(
        'DELETE FROM task_completions WHERE user_id = $1 AND date_key = $2 AND task_id = $3',
        [req.userId, dateKey, taskId]
      );
    } else {
      await pool.query(
        'INSERT INTO task_completions (user_id, date_key, task_id) VALUES ($1, $2, $3)',
        [req.userId, dateKey, taskId]
      );
    }

    const listRes = await pool.query(
      'SELECT task_id FROM task_completions WHERE user_id = $1 AND date_key = $2',
      [req.userId, dateKey]
    );

    return res.json({
      success: true,
      dateKey,
      completedTaskIds: listRes.rows.map((r) => r.task_id),
    });
  } catch (error) {
    console.error('[todayController.toggleCompletion]', error);
    return res.status(500).json({ success: false, message: 'Could not update task completion.' });
  }
}
