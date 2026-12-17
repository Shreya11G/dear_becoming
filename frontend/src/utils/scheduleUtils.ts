import { WEEKDAYS_SHORT } from '../constants/dates.constants';
import { ScheduledTask } from '../types/planner.types';
import { formatPrettyDate, parseDateKey } from './dateUtils';

// Check whether an active task is scheduled on a given YYYY-MM-DD date
export const isTaskScheduledForDate = (task: ScheduledTask, dateKey: string): boolean => {
  if (task.isDeleted) return false;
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

// Return all active tasks scheduled for a specific date
export const getTasksScheduledForDate = (
  tasks: ScheduledTask[],
  dateKey: string
): ScheduledTask[] => {
  return tasks.filter((task) => isTaskScheduledForDate(task, dateKey));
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