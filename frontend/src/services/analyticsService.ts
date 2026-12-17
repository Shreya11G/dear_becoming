import { CompletionMap } from '../types/planner.types';
import { apiRequest } from './apiClient';

export const analyticsService = {
  // Fetch all date-keyed task completions for the selected year (powers Today, Graphs & Year View)
  getCompletionsByYear: (year: number) =>
    apiRequest<{ success: boolean; completions: CompletionMap }>(
      `/api/analytics/completions?year=${year}`
    ),
};
