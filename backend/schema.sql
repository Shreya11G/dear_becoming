-- Dear Becoming — PostgreSQL Schema
-- Automatically applied by backend/src/config/db.js on startup,
-- or you can run this file manually against your PostgreSQL database.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(80) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  avatar TEXT NOT NULL DEFAULT 'teddy',
  custom_photo TEXT,
  diary_title VARCHAR(60) NOT NULL DEFAULT 'Dear Becoming',
  is_account_verified BOOLEAN NOT NULL DEFAULT FALSE,
  verify_otp VARCHAR(6),
  verify_otp_expire_at BIGINT,
  reset_otp VARCHAR(6),
  reset_otp_expire_at BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS scheduled_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(160) NOT NULL,
  color VARCHAR(20) NOT NULL DEFAULT '#F472B6',
  schedule_type VARCHAR(20) NOT NULL CHECK (schedule_type IN ('daily', 'customDays', 'specificDate')),
  days_of_week INTEGER[] NOT NULL DEFAULT '{}',
  specific_date VARCHAR(10) NOT NULL DEFAULT '',
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scheduled_tasks_user ON scheduled_tasks(user_id);

CREATE TABLE IF NOT EXISTS task_completions (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date_key VARCHAR(10) NOT NULL,
  task_id UUID NOT NULL REFERENCES scheduled_tasks(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, date_key, task_id)
);

CREATE INDEX IF NOT EXISTS idx_task_completions_user_date ON task_completions(user_id, date_key);

CREATE TABLE IF NOT EXISTS todos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text VARCHAR(240) NOT NULL,
  tag VARCHAR(20) NOT NULL DEFAULT 'personal' CHECK (tag IN ('personal', 'study', 'work', 'self-care')),
  done BOOLEAN NOT NULL DEFAULT FALSE,
  done_date VARCHAR(10),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_todos_user ON todos(user_id);

CREATE TABLE IF NOT EXISTS diary_entries (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date_key VARCHAR(10) NOT NULL,
  mood VARCHAR(20) NOT NULL DEFAULT '',
  gratitude TEXT NOT NULL DEFAULT '',
  highlight TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, date_key)
);

CREATE INDEX IF NOT EXISTS idx_diary_entries_user_date ON diary_entries(user_id, date_key);

CREATE TABLE IF NOT EXISTS streak_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_key VARCHAR(32) NOT NULL,
  badge_type VARCHAR(16) NOT NULL CHECK (badge_type IN ('monthly', 'yearly')),
  label VARCHAR(40) NOT NULL,
  year INTEGER NOT NULL,
  month INTEGER,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, badge_key)
);

CREATE INDEX IF NOT EXISTS idx_streak_badges_user ON streak_badges(user_id);
