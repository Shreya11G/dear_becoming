import type { DiaryMood, TodoTag } from '../types/planner.types';

// Pastel tag colors available when adding a task in Planner
export const TASK_COLORS: string[] = [
  '#F472B6',
  '#C084FC',
  '#38BDF8',
  '#FB7185',
  '#34D399',
  '#FBBF24',
  '#818CF8',
  '#FB923C',
];

export interface TodoTagOption {
  id: TodoTag;
  label: string;
  bg: string;
  text: string;
}

export const TODO_TAGS: TodoTagOption[] = [
  { id: 'personal', label: 'Personal', bg: '#FCE7F3', text: '#BE185D' },
  { id: 'study', label: 'Study', bg: '#EDE9FE', text: '#6D28D9' },
  { id: 'work', label: 'Work', bg: '#DBEAFE', text: '#1D4ED8' },
  { id: 'self-care', label: 'Self-Care', bg: '#D1FAE5', text: '#047857' },
];

export interface DiaryMoodOption {
  id: Exclude<DiaryMood, ''>;
  label: string;
  color: string;
}

export const DIARY_MOODS: DiaryMoodOption[] = [
  { id: 'happy', label: 'Happy', color: '#EC4899' },
  { id: 'grateful', label: 'Grateful', color: '#F43F5E' },
  { id: 'calm', label: 'Calm', color: '#F59E0B' },
  { id: 'productive', label: 'Productive', color: '#8B5CF6' },
  { id: 'tired', label: 'Tired', color: '#6366F1' },
  { id: 'low', label: 'Low', color: '#3B82F6' },
];
