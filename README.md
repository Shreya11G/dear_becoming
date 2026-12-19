# Dear Becoming

A full-stack, pastel-themed personal habit tracker, daily planner, reactive Teddy companion, analytics studio, and private diary built with **React 19 + TypeScript + Vite**, **Node.js + Express**, and **Neon Lakebase Postgres**.

---

## Key Features

### 1. Today's Tasks & Strict 100% Daily Streak
- **Scheduled Tasks View (`/today`):** Displays tasks due today across **Every Day (Daily)**, **Custom Days (`Sun–Sat`)**, and **Specific Date** schedules using a **5:00 AM daily rollover** so late-night check-ins still count toward the same day.
- **History-Safe Completion:** Once you mark a task **Done** today, it stays committed in today's count and streak until you explicitly undo it—even if you delete the task in Planner for future days.
- **Strict 100% Streak Rule:** A day counts toward your current and best streak only when **100%** of that day's scheduled tasks are completed.
- **Anytime Bonus To-Do List:** Flexible side tasks tagged with `Personal`, `Study`, `Work`, or `Self-Care` without breaking your scheduled streak rules.

### 2. Animated 3D-Plush Teddy Companion
- **Reactive Moods:**
  - **`< 50%` Done — Feeling Sad:** Worried brows, teary blinking eyes with animated teardrop, sigh motion, and a raincloud overhead.
  - **`50% – 99%` Done — Feeling Happy:** Sparkling eyes, rosy cheeks, cheerful smile, gentle bounce, floating heart, and twinkling star.
  - **`100%` Done — Jumping with Joy:** Squash-and-stretch jump loop, dynamic ground shadow, waving arms, wiggling ears, confetti, and celebration message.

### 3. Planner (`/planner`)
- Create **Daily**, **Custom Days**, or **Specific Date** tasks with **8 pastel tag colors**.
- Filter active tasks by schedule type (`All`, `Daily`, `Custom Days`, `Specific Date`).
- Delete tasks from future schedules while preserving past completion records, with a collapsible **Archived Tasks** drawer to restore them anytime.

### 4. Dear Diary (`/diary`)
- **Monthly Calendar View:** Highlights today and shows saved mood badges on days with entries.
- **Lined Notebook Sheet:** Track daily mood (`Happy`, `Grateful`, `Calm`, `Productive`, `Tired`, `Low`), **One thing I'm grateful for**, **Highlight of the day**, and freeform journal text.
- **Auto-Save & Read-Only Memories:** Today's page auto-saves privately while past dates open in read-only memory mode.

### 5. Graphs, Year in Pixels & Permanent Streak Batches
- **Graphs (`/graphs`):** Interactive `Chart.js` daily completion curve (green points for 100% streak days, pink points for incomplete days), clickable mini-calendar, and **Day Inspector**.
- **Year View (`/year`):** 12-month pixel heatmap (`Jan–Dec`), annual summary metrics (`Tasks Completed`, `100% Streak Days`, `Diary Pages`), and synced **Day Inspector**.
- **Permanent Streak Batches:** Completing every day of a month (e.g., `Jan 2026`, `Jan 2027`) or a full year (e.g., `2027`) unlocks permanent **Monthly** and **Full-Year** batches persisted in PostgreSQL (`streak_badges`).

### 6. Authentication & Profile Customization
- **JWT Auth (Cookie + Bearer Fallback):** Supports both HTTP-only JWT cookies and `Authorization: Bearer <token>` headers for seamless cross-origin hosting (Vercel ↔ Render).
- **Email Verification & Password Reset:** 6-digit OTP verification and 3-step password reset powered by **Brevo SMTP** via Nodemailer (with a local terminal log fallback in dev when SMTP credentials aren't configured).
- **Customize Your DP & Journal Title:** Editable header journal title, 8 pastel icon presets, and client-side cropped `160×160` custom photo upload.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 8, React Router 7, Chart.js (`react-chartjs-2`), Lucide React, React Toastify |
| **Backend** | Node.js (ESM), Express 5, `pg` (`node-postgres`), `jsonwebtoken`, `bcryptjs`, `cookie-parser`, `cors`, `nodemailer` |
| **Database** | PostgreSQL (**Neon Lakebase Postgres** — pooled `DATABASE_URL` for queries, direct `DATABASE_URL_UNPOOLED` for schema setup) |
| **Deployment** | Frontend on **Vercel**, Backend on **Render** / **Railway**, Database on **Neon** |

---

## Project Structure

```text
dear-becoming/
├── neon.ts                         # Neon branch & service configuration
├── package.json                    # Root scripts (build, lint, dev helpers)
├── backend/
│   ├── server.js                   # Express server entry point
│   ├── schema.sql                  # PostgreSQL schema (auto-applied on startup)
│   ├── .env.example                # Backend environment template
│   └── src/
│       ├── config/
│       │   ├── db.js               # Pooled runtime Pool + direct migration Pool
│       │   ├── env.js              # Loads .env.local, root .env, and backend/.env
│       │   └── nodemailer.js       # Brevo SMTP transporter + dev console fallback
│       ├── controllers/            # Auth, User, Task, Today, Analytics, Todo, Diary
│       ├── middleware/             # JWT cookie + Bearer token auth middleware
│       ├── routes/                 # Express route modules under /api/*
│       └── utils/                  # DB row-to-API JSON formatters
└── frontend/
    ├── index.html
    ├── vercel.json                 # SPA rewrite rules for React Router
    ├── vite.config.ts              # Local /api proxy -> http://localhost:4000
    ├── .env.example                # Frontend environment template
    └── src/
        ├── App.tsx                 # Route definitions & Protected/Public guards
        ├── components/             # Header, DiaryLayout, Auth UI, TeddyCompanion, DayInspector, StreakBadgesCard
        ├── constants/              # Avatar presets, pastel tag/mood colors, calendar constants
        ├── context/                # AuthContext & PlannerContext
        ├── pages/                  # Auth pages + Today, Planner, Diary, Graphs, YearView
        ├── services/               # Typed fetch API client & service modules
        ├── styles/                 # Global design tokens & utility classes (theme.css)
        ├── types/                  # TypeScript interfaces for auth & planner domain
        └── utils/                  # Date rollover, schedule matching, streak & badge evaluators
```

---

## Database Schema

[backend/schema.sql](backend/schema.sql) automatically creates these tables on startup:
- `users`: User profile, hashed password, avatar/custom photo, journal title, verification & reset OTP fields
- `scheduled_tasks`: Active & archived scheduled tasks (`daily`, `customDays`, `specificDate`)
- `task_completions`: Date-keyed (`YYYY-MM-DD`) completed task records
- `todos`: Anytime bonus to-do items with tags and completion dates
- `diary_entries`: Private per-day mood, gratitude, highlight, and journal text
- `streak_badges`: Permanently unlocked monthly (`month:YYYY-MM`) and yearly (`year:YYYY`) streak batches

---

## Getting Started Locally

### Prerequisites
- **Node.js** 20+
- A **PostgreSQL** database (e.g., [Neon](https://console.neon.tech) or local Postgres)
- *(Optional)* A [Brevo](https://app.brevo.com) SMTP login & key for sending real OTP emails

### 1. Install Dependencies
```bash
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure Environment Variables

#### Backend (`backend/.env` or root `.env.local` via `neon env pull`)
Copy `backend/.env.example` to `backend/.env` (or use `neon deploy` to populate root `.env.local`):
```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST-pooler.REGION.aws.neon.tech/neondb?sslmode=require
DATABASE_URL_UNPOOLED=postgresql://USER:PASSWORD@HOST.REGION.aws.neon.tech/neondb?sslmode=require
DATABASE_SSL=true

JWT_SECRET=replace_with_a_long_random_secret_string
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=your_brevo_smtp_login@smtp-brevo.com
SMTP_PASS=your_brevo_smtp_key
SENDER_EMAIL=your_verified_sender_email
```
> **Local OTP tip:** If `SMTP_*` variables remain placeholders in `development`, OTP codes are logged directly in the backend terminal console.

#### Frontend (`frontend/.env`)
```env
# Leave empty locally to use Vite's /api proxy -> http://localhost:4000
VITE_API_URL=
```

### 3. Run Locally
Open two terminals from the project root:

```bash
# Terminal 1 — Start Express + PostgreSQL API (http://localhost:4000)
npm run dev:backend

# Terminal 2 — Start Vite React Frontend (http://localhost:5173)
npm run dev:frontend
```

### 4. Build & Lint
```bash
npm run build
npm run lint
```

---

## API Reference

| Group | Endpoints |
| --- | --- |
| **Health** | `GET /api/health` |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/is-auth`, `POST /api/auth/send-verify-otp`, `POST /api/auth/verify-account`, `POST /api/auth/send-reset-otp`, `POST /api/auth/reset-password` |
| **User** | `GET /api/user/data`, `PATCH /api/user/profile` |
| **Planner Tasks** | `GET /api/tasks`, `POST /api/tasks`, `PATCH /api/tasks/:taskId/archive`, `PATCH /api/tasks/:taskId/restore` |
| **Today** | `POST /api/today/toggle` |
| **Analytics & Badges** | `GET /api/analytics/completions?year=YYYY`, `GET /api/analytics/badges`, `POST /api/analytics/badges` |
| **Anytime To-Dos** | `GET /api/todos`, `POST /api/todos`, `PATCH /api/todos/:todoId/toggle`, `DELETE /api/todos/:todoId` |
| **Diary** | `GET /api/diary?year=YYYY`, `PUT /api/diary/:dateKey` |

---

## Deployment

### Backend (Render / Railway)
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:** `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `DATABASE_SSL=true`, `JWT_SECRET`, `NODE_ENV=production`, `PORT=4000`, `FRONTEND_URL=https://dear-becoming-dy9r-eight.vercel.app`, and `SMTP_*` keys.

### Frontend (Vercel)
- **Root Directory:** `frontend`
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** `VITE_API_URL=https://dear-becoming.onrender.com`
