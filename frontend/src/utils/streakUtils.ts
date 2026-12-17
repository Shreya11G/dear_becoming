import {
  CompletionMap,
  DiaryEntry,
  ScheduledTask,
  StreakStats,
  TeddyMood,
} from '../types/planner.types';
import { parseDateKey, shiftDateKey } from './dateUtils';
import { getTasksScheduledForDate } from './scheduleUtils';

// Strict 100% Streak Rule:
// A day counts ONLY when every scheduled task for that day is completed.
// For past days where tasks were later archived, preserved completion history still counts.
export const isDayStreakComplete = (
  dateKey: string,
  tasks: ScheduledTask[],
  completions: CompletionMap,
  todayKey: string
): boolean => {
  const doneIds = completions[dateKey] || [];
  const scheduled = getTasksScheduledForDate(tasks, dateKey);

  if (scheduled.length === 0) {
    return dateKey < todayKey ? doneIds.length > 0 : false;
  }

  return scheduled.every((task) => doneIds.includes(task.id));
};

// Calculate current streak, best streak, and today's completion stats
export const calculateStreakStats = (
  tasks: ScheduledTask[],
  completions: CompletionMap,
  todayKey: string
): StreakStats => {
  const scheduledToday = getTasksScheduledForDate(tasks, todayKey);
  const todayIds = completions[todayKey] || [];
  const todayDoneCount = scheduledToday.filter((t) => todayIds.includes(t.id)).length;
  const todayTotalCount = scheduledToday.length;
  const todayComplete = todayTotalCount > 0 && todayDoneCount === todayTotalCount;

  // Count consecutive 100% streak days ending yesterday
  let streakUpToYesterday = 0;
  let cursor = shiftDateKey(todayKey, -1);
  for (let i = 0; i < 365; i++) {
    if (isDayStreakComplete(cursor, tasks, completions, todayKey)) {
      streakUpToYesterday += 1;
      cursor = shiftDateKey(cursor, -1);
    } else {
      break;
    }
  }

  // Today only adds +1 once 100% of today's scheduled tasks are checked off
  const currentStreak = todayComplete ? streakUpToYesterday + 1 : streakUpToYesterday;

  // Compute all-time best streak from completion history up to today
  const sortedKeys = Object.keys(completions)
    .filter((k) => k <= todayKey)
    .sort();

  let bestStreak = currentStreak;
  let running = 0;
  let prevDate: Date | null = null;

  for (const key of sortedKeys) {
    if (isDayStreakComplete(key, tasks, completions, todayKey)) {
      const dt = parseDateKey(key);
      if (prevDate && Math.round((dt.getTime() - prevDate.getTime()) / 86_400_000) === 1) {
        running += 1;
      } else {
        running = 1;
      }
      if (running > bestStreak) bestStreak = running;
      prevDate = dt;
    } else {
      running = 0;
      prevDate = null;
    }
  }

  return {
    currentStreak,
    bestStreak,
    todayComplete,
    streakUpToYesterday,
    todayDoneCount,
    todayTotalCount,
  };
};

// Reactive Teddy Bear mood rule:
// < 50% -> sad | 50% to 99% -> happy | 100% -> celebrate (jumping)
export const getTeddyMood = (doneCount: number, totalCount: number): TeddyMood => {
  if (totalCount <= 0) return 'sad';
  if (doneCount === totalCount) return 'celebrate';
  if (doneCount / totalCount >= 0.5) return 'happy';
  return 'sad';
};

export const hasDiaryContent = (entry?: DiaryEntry): boolean => {
  if (!entry) return false;
  return Boolean(
    entry.mood || entry.gratitude.trim() || entry.highlight.trim() || entry.content.trim()
  );
};
