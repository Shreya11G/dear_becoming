import { SHORT_MONTH_NAMES } from '../constants/dates.constants';
import type {
  CompletionMap,
  DiaryEntry,
  MonthBadgeStatus,
  ScheduledTask,
  StreakBadge,
  StreakBadgePayload,
  StreakStats,
  TeddyMood,
  YearBadgeStatus,
} from '../types/planner.types';
import { formatDateKey, getDaysInMonth, pad2, parseDateKey, shiftDateKey } from './dateUtils';
import { getTasksForDate } from './scheduleUtils';

// Strict 100% Streak Rule:
// A day counts ONLY when every scheduled task for that day is completed.
// Completed tasks remain committed for that day even if deleted for future schedules.
export const isDayStreakComplete = (
  dateKey: string,
  tasks: ScheduledTask[],
  completions: CompletionMap,
  todayKey: string
): boolean => {
  const doneIds = completions[dateKey] || [];
  const scheduled = getTasksForDate(tasks, completions, dateKey, todayKey);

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
  const scheduledToday = getTasksForDate(tasks, completions, todayKey, todayKey);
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

export const getMonthBadgeKey = (year: number, monthIndex: number): string => {
  return `month:${year}-${pad2(monthIndex + 1)}`;
};

export const getYearBadgeKey = (year: number): string => {
  return `year:${year}`;
};

export const getMonthBadgeLabel = (year: number, monthIndex: number): string => {
  return `${SHORT_MONTH_NAMES[monthIndex]} ${year}`;
};

export const getYearBadgeLabel = (year: number): string => {
  return `${year}`;
};

export const evaluateYearBadges = (
  year: number,
  tasks: ScheduledTask[],
  completions: CompletionMap,
  todayKey: string,
  unlockedBadges: StreakBadge[]
): {
  months: MonthBadgeStatus[];
  yearStatus: YearBadgeStatus;
  newlyEarned: StreakBadgePayload[];
} => {
  const badgeMap = new Map(unlockedBadges.map((b) => [b.badgeKey, b]));
  const newlyEarned: StreakBadgePayload[] = [];
  const months: MonthBadgeStatus[] = [];

  let yearCompletedDays = 0;
  let yearTotalDays = 0;

  for (let m = 0; m < 12; m++) {
    const totalDays = getDaysInMonth(year, m);
    let completedDays = 0;

    for (let d = 1; d <= totalDays; d++) {
      const dateKey = formatDateKey(year, m, d);
      if (isDayStreakComplete(dateKey, tasks, completions, todayKey)) {
        completedDays += 1;
      }
    }

    yearCompletedDays += completedDays;
    yearTotalDays += totalDays;

    const badgeKey = getMonthBadgeKey(year, m);
    const label = getMonthBadgeLabel(year, m);
    const existing = badgeMap.get(badgeKey);
    const earnedNow = completedDays === totalDays;
    const unlocked = Boolean(existing) || earnedNow;

    if (earnedNow && !existing) {
      newlyEarned.push({
        badgeKey,
        badgeType: 'monthly',
        label,
        year,
        month: m,
      });
    }

    months.push({
      badgeKey,
      label,
      year,
      month: m,
      completedDays,
      totalDays,
      unlocked,
      unlockedAt: existing?.unlockedAt,
    });
  }

  const yearKey = getYearBadgeKey(year);
  const yearLabel = getYearBadgeLabel(year);
  const existingYear = badgeMap.get(yearKey);
  const yearEarnedNow = yearTotalDays > 0 && yearCompletedDays === yearTotalDays;
  const yearUnlocked = Boolean(existingYear) || yearEarnedNow;

  if (yearEarnedNow && !existingYear) {
    newlyEarned.push({
      badgeKey: yearKey,
      badgeType: 'yearly',
      label: yearLabel,
      year,
      month: null,
    });
  }

  return {
    months,
    yearStatus: {
      badgeKey: yearKey,
      label: yearLabel,
      year,
      completedDays: yearCompletedDays,
      totalDays: yearTotalDays,
      unlocked: yearUnlocked,
      unlockedAt: existingYear?.unlockedAt,
    },
    newlyEarned,
  };
};
