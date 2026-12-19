import type { DiaryEntry, DiaryMap } from '../types/planner.types';
import { apiRequest } from './apiClient';

export const diaryService = {
  // Fetch all diary entries for a given year (or all if omitted)
  getDiaryEntries: (year?: number) =>
    apiRequest<{ success: boolean; diary: DiaryMap }>(
      year ? `/api/diary?year=${year}` : '/api/diary'
    ),

  // Save or clear today's diary page
  saveDiaryEntry: (dateKey: string, entry: DiaryEntry, signal?: AbortSignal) =>
    apiRequest<{ success: boolean; entry?: DiaryEntry }>(`/api/diary/${dateKey}`, {
      method: 'PUT',
      body: entry,
      signal,
    }),
};