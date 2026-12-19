import { pool } from '../config/db.js';
import { formatTask } from '../utils/formatters.js';

const VALID_TYPES = new Set(['daily', 'customDays', 'specificDate']);

export async function getTasks(req, res) {
  try {
    const result = await pool.query(
      `SELECT * FROM scheduled_tasks
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.userId]
    );
    return res.json({
      success: true,
      tasks: result.rows.map(formatTask),
    });
  } catch (error) {
    console.error('[taskController.getTasks]', error);
    return res.status(500).json({ success: false, message: 'Failed to load scheduled tasks.' });
  }
}

export async function createTask(req, res) {
  const name = String(req.body?.name || '').trim();
  const color = String(req.body?.color || '#F472B6').trim();
  const scheduleType = String(req.body?.scheduleType || '');
  const daysOfWeek = Array.isArray(req.body?.daysOfWeek)
    ? req.body.daysOfWeek.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)
    : [];
  const specificDate = String(req.body?.specificDate || '').trim();

  if (!name) {
    return res.status(400).json({ success: false, message: 'Task name is required.' });
  }
  if (!VALID_TYPES.has(scheduleType)) {
    return res.status(400).json({ success: false, message: 'Invalid schedule type.' });
  }
  if (scheduleType === 'customDays' && daysOfWeek.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Select at least one day of the week for custom days.',
    });
  }
  if (scheduleType === 'specificDate' && !/^\d{4}-\d{2}-\d{2}$/.test(specificDate)) {
    return res.status(400).json({
      success: false,
      message: 'Pick a valid YYYY-MM-DD date for a specific date task.',
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO scheduled_tasks (user_id, name, color, schedule_type, days_of_week, specific_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        req.userId,
        name.slice(0, 160),
        color.slice(0, 20),
        scheduleType,
        scheduleType === 'customDays' ? daysOfWeek : [],
        scheduleType === 'specificDate' ? specificDate : '',
      ]
    );

    return res.status(201).json({
      success: true,
      task: formatTask(result.rows[0]),
    });
  } catch (error) {
    console.error('[taskController.createTask]', error);
    return res.status(500).json({ success: false, message: 'Could not create task.' });
  }
}

export async function archiveTask(req, res) {
  const { taskId } = req.params;
  try {
    const result = await pool.query(
      `UPDATE scheduled_tasks
       SET is_deleted = TRUE
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [taskId, req.userId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }
    return res.json({ success: true, task: formatTask(result.rows[0]) });
  } catch (error) {
    console.error('[taskController.archiveTask]', error);
    return res.status(500).json({ success: false, message: 'Could not archive task.' });
  }
}

export async function restoreTask(req, res) {
  const { taskId } = req.params;
  try {
    const result = await pool.query(
      `UPDATE scheduled_tasks
       SET is_deleted = FALSE
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [taskId, req.userId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }
    return res.json({ success: true, task: formatTask(result.rows[0]) });
  } catch (error) {
    console.error('[taskController.restoreTask]', error);
    return res.status(500).json({ success: false, message: 'Could not restore task.' });
  }
}
