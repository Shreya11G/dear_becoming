import { WEEKDAYS_SHORT } from '../constants/dates.constants';
import type { CompletionMap, ScheduledTask } from '../types/planner.types';
import {
  formatPrettyDate,
  getEffectiveDateKeyFromIso,
  parseDateKey,
} from './dateUtils';

// Check whether a task's schedule pattern matches a YYYY-MM-DD date (ignoring deleted state)
export const matchesSchedulePattern = (task: ScheduledTask, dateKey: string): boolean => {
  if (task.scheduleType === 'daily') return true;
  if (task.scheduleType === 'customDays') {
    const weekday = parseDateKey(dateKey).getDay();
    return task.daysOfWeek.includes(weekday);
  }
  if (task.scheduleType === 'specificDate') {
    return task.specificDate === dateKey;
  }
  return false;
};

// Check whether an active task is scheduled on a given YYYY-MM-DD date
export const isTaskScheduledForDate = (task: ScheduledTask, dateKey: string): boolean => {
  if (task.isDeleted) return false;
  return matchesSchedulePattern(task, dateKey);
};

// Return all active tasks scheduled for a specific date
export const getTasksScheduledForDate = (
  tasks: ScheduledTask[],
  dateKey: string
): ScheduledTask[] => {
  return tasks.filter((task) => isTaskScheduledForDate(task, dateKey));
};

// Return all tasks that belong to a date:
// - Today: active scheduled tasks + any deleted tasks already marked done today (until undone)
// - Future (> todayKey): active scheduled tasks only
// - Past (< todayKey): tasks already completed on that day + active tasks that existed on/before that day
export const getTasksForDate = (
  tasks: ScheduledTask[],
  completions: CompletionMap,
  dateKey: string,
  todayKey: string
): ScheduledTask[] => {
  const doneIds = completions[dateKey] || [];

  if (dateKey > todayKey) {
    return getTasksScheduledForDate(tasks, dateKey);
  }

  if (dateKey === todayKey) {
    return tasks.filter(
      (task) => isTaskScheduledForDate(task, dateKey) || doneIds.includes(task.id)
    );
  }

  // Past date (< todayKey): preserve completed history and ignore tasks created in the future
  return tasks.filter((task) => {
    if (doneIds.includes(task.id)) return true;
    if (task.isDeleted) return false;
    if (!matchesSchedulePattern(task, dateKey)) return false;
    if (!task.createdAt) return true;
    const createdDateKey = getEffectiveDateKeyFromIso(task.createdAt);
    return !createdDateKey || createdDateKey <= dateKey;
  });
};

// Human-readable badge text for a task's schedule
export const getScheduleSummary = (task: ScheduledTask, todayKey: string): string => {
  if (task.scheduleType === 'daily') return 'Every day';
  if (task.scheduleType === 'customDays') {
    const sorted = [...task.daysOfWeek].sort((a, b) => a - b);
    if (sorted.length === 0) return 'No days selected';
    if (sorted.length === 7) return 'Every day';
    return sorted.map((d) => WEEKDAYS_SHORT[d]).join(', ');
  }
  if (task.scheduleType === 'specificDate') {
    return task.specificDate === todayKey
      ? `Today Only (${formatPrettyDate(task.specificDate)})`
      : formatPrettyDate(task.specificDate);
  }
  return 'Scheduled';
};
