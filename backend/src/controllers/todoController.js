import { pool } from '../config/db.js';
import { formatTodo } from '../utils/formatters.js';

const VALID_TAGS = new Set(['personal', 'study', 'work', 'self-care']);

export async function getTodos(req, res) {
  try {
    const result = await pool.query(
      `SELECT * FROM todos
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.userId]
    );
    return res.json({ success: true, todos: result.rows.map(formatTodo) });
  } catch (error) {
    console.error('[todoController.getTodos]', error);
    return res.status(500).json({ success: false, message: 'Failed to load to-dos.' });
  }
}

export async function createTodo(req, res) {
  const text = String(req.body?.text || '').trim();
  const tag = VALID_TAGS.has(req.body?.tag) ? req.body.tag : 'personal';

  if (!text) {
    return res.status(400).json({ success: false, message: 'To-do text is required.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO todos (user_id, text, tag)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [req.userId, text.slice(0, 240), tag]
    );
    return res.status(201).json({ success: true, todo: formatTodo(result.rows[0]) });
  } catch (error) {
    console.error('[todoController.createTodo]', error);
    return res.status(500).json({ success: false, message: 'Could not add to-do.' });
  }
}

export async function toggleTodo(req, res) {
  const { todoId } = req.params;
  const doneDate = String(req.body?.doneDate || '').trim();

  try {
    const existing = await pool.query(
      'SELECT * FROM todos WHERE id = $1 AND user_id = $2',
      [todoId, req.userId]
    );
    if (existing.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'To-do not found.' });
    }

    const current = existing.rows[0];
    const nextDone = !current.done;
    const nextDoneDate = nextDone && /^\d{4}-\d{2}-\d{2}$/.test(doneDate) ? doneDate : null;

    const updated = await pool.query(
      `UPDATE todos
       SET done = $1, done_date = $2
       WHERE id = $3 AND user_id = $4
       RETURNING *`,
      [nextDone, nextDoneDate, todoId, req.userId]
    );

    return res.json({ success: true, todo: formatTodo(updated.rows[0]) });
  } catch (error) {
    console.error('[todoController.toggleTodo]', error);
    return res.status(500).json({ success: false, message: 'Could not update to-do.' });
  }
}

export async function deleteTodo(req, res) {
  const { todoId } = req.params;
  try {
    const result = await pool.query(
      'DELETE FROM todos WHERE id = $1 AND user_id = $2',
      [todoId, req.userId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'To-do not found.' });
    }
    return res.json({ success: true });
  } catch (error) {
    console.error('[todoController.deleteTodo]', error);
    return res.status(500).json({ success: false, message: 'Could not delete to-do.' });
  }
}
