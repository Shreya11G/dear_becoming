// How a Planner task repeats
export type ScheduleType = 'daily' | 'customDays' | 'specificDate';

// Scheduled task managed in Planner (soft-deleted via isDeleted to keep history)
export interface ScheduledTask {
  id: string;
  name: string;
  color: string;
  scheduleType: ScheduleType;
  daysOfWeek: number[]; // 0 = Sun ... 6 = Sat
  specificDate: string; // YYYY-MM-DD (used when scheduleType === 'specificDate')
  isDeleted: boolean;
  createdAt?: string;
}

// Maps YYYY-MM-DD -> array of completed task IDs
export type CompletionMap = Record<string, string[]>;

// Bonus Anytime To-Do tags
export type TodoTag = 'personal' | 'study' | 'work' | 'self-care';

// Flexible bonus To-Do item shown below Today's Tasks
export interface TodoItem {
  id: string;
  text: string;
  tag: TodoTag;
  done: boolean;
  doneDate: string | null;
  createdAt?: string;
}

// Dear Diary mood options
export type DiaryMood = 'happy' | 'grateful' | 'calm' | 'productive' | 'tired' | 'low' | '';

// Single day's Dear Diary entry
export interface DiaryEntry {
  mood: DiaryMood;
  gratitude: string;
  highlight: string;
  content: string;
  updatedAt?: string;
}

// Maps YYYY-MM-DD -> DiaryEntry
export type DiaryMap = Record<string, DiaryEntry>;

// Strict 100% daily streak metrics
export interface StreakStats {
  currentStreak: number;
  bestStreak: number;
  todayComplete: boolean;
  streakUpToYesterday: number;
  todayDoneCount: number;
  todayTotalCount: number;
}

// Reactive Teddy Bear mood states (<50% sad, 50-99% happy, 100% celebrate)
export type TeddyMood = 'sad' | 'happy' | 'celebrate';

export type BadgeType = 'monthly' | 'yearly';

export interface StreakBadge {
  id?: string;
  badgeKey: string;
  badgeType: BadgeType;
  label: string;
  year: number;
  month: number | null;
  unlockedAt?: string;
}

export interface StreakBadgePayload {
  badgeKey: string;
  badgeType: BadgeType;
  label: string;
  year: number;
  month: number | null;
}

export interface MonthBadgeStatus {
  badgeKey: string;
  label: string;
  year: number;
  month: number;
  completedDays: number;
  totalDays: number;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface YearBadgeStatus {
  badgeKey: string;
  label: string;
  year: number;
  completedDays: number;
  totalDays: number;
  unlocked: boolean;
  unlockedAt?: string;
}
