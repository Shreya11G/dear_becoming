import { SHORT_MONTH_NAMES, WEEKDAYS_SHORT } from '../constants/dates.constants';

export const pad2 = (n: number): string => String(n).padStart(2, '0');

// Build YYYY-MM-DD key from numeric parts (monthIndex is 0–11)
export const formatDateKey = (year: number, monthIndex: number, day: number): string => {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
};

// 5:00 AM daily rollover so late-night check-ins still belong to the same day
export const getEffectiveToday = (): Date => {
  const now = new Date();
  if (now.getHours() < 5) {
    now.setDate(now.getDate() - 1);
  }
  now.setHours(0, 0, 0, 0);
  return now;
};

export const getTodayKey = (): string => {
  const d = getEffectiveToday();
  return formatDateKey(d.getFullYear(), d.getMonth(), d.getDate());
};

export const parseDateKey = (dateKey: string): Date => {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

// Example: "Wed, Dec 9, 2026"
export const formatPrettyDate = (dateKey: string): string => {
  if (!dateKey) return '';
  const dt = parseDateKey(dateKey);
  return `${WEEKDAYS_SHORT[dt.getDay()]}, ${SHORT_MONTH_NAMES[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}`;
};

export const getDaysInMonth = (year: number, monthIndex: number): number => {
  return new Date(year, monthIndex + 1, 0).getDate();
};

export const getFirstDayOfMonth = (year: number, monthIndex: number): number => {
  return new Date(year, monthIndex, 1).getDay();
};

export const shiftDateKey = (dateKey: string, deltaDays: number): string => {
  const dt = parseDateKey(dateKey);
  dt.setDate(dt.getDate() + deltaDays);
  return formatDateKey(dt.getFullYear(), dt.getMonth(), dt.getDate());
};

// Convert an ISO timestamp to a YYYY-MM-DD key using the same 5:00 AM daily rollover
export const getEffectiveDateKeyFromIso = (isoString: string): string => {
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return '';
  if (dt.getHours() < 5) {
    dt.setDate(dt.getDate() - 1);
  }
  return formatDateKey(dt.getFullYear(), dt.getMonth(), dt.getDate());
};