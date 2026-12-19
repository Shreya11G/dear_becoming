import express from 'express';
import {
  archiveTask,
  createTask,
  getTasks,
  restoreTask,
} from '../controllers/taskController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);
router.get('/', getTasks);
router.post('/', createTask);
router.patch('/:taskId/archive', archiveTask);
router.patch('/:taskId/restore', restoreTask);

export default router;
