import express from 'express';
import {
  createTodo,
  deleteTodo,
  getTodos,
  toggleTodo,
} from '../controllers/todoController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);
router.get('/', getTodos);
router.post('/', createTodo);
router.patch('/:todoId/toggle', toggleTodo);
router.delete('/:todoId', deleteTodo);

export default router;
