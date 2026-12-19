import './src/config/env.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { initDb } from './src/config/db.js';
import analyticsRoutes from './src/routes/analyticsRoutes.js';
import authRoutes from './src/routes/authRoutes.js';
import diaryRoutes from './src/routes/diaryRoutes.js';
import taskRoutes from './src/routes/taskRoutes.js';
import todayRoutes from './src/routes/todayRoutes.js';
import todoRoutes from './src/routes/todoRoutes.js';
import userRoutes from './src/routes/userRoutes.js';

const app = express();
const PORT = Number(process.env.PORT || 4000);

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.set('trust proxy', 1);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({ success: true, service: 'dear-becoming-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/today', todayRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/todos', todoRoutes);
app.use('/api/diary', diaryRoutes);

app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'API route not found.' });
});

async function startServer() {
  try {
    await initDb();
  } catch (error) {
    console.error('[DB] Startup connection failed:', error.message);
  }

  app.listen(PORT, () => {
    console.log(`[Server] Dear Becoming API running on http://localhost:${PORT}`);
  });
}

startServer();
