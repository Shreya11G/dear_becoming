import type {
  CompletionMap,
  StreakBadge,
  StreakBadgePayload,
} from '../types/planner.types';
import { apiRequest } from './apiClient';

export const analyticsService = {
  // Fetch all date-keyed task completions for the selected year (powers Today, Graphs & Year View)
  getCompletionsByYear: (year: number) =>
    apiRequest<{ success: boolean; completions: CompletionMap }>(
      `/api/analytics/completions?year=${year}`
    ),

  // Fetch all permanently unlocked monthly and yearly streak badges
  getBadges: () => apiRequest<{ success: boolean; badges: StreakBadge[] }>('/api/analytics/badges'),

  // Persist newly unlocked monthly/yearly streak badges in Neon Postgres
  unlockBadges: (badges: StreakBadgePayload[]) =>
    apiRequest<{
      success: boolean;
      newlyUnlocked: StreakBadge[];
      badges: StreakBadge[];
    }>('/api/analytics/badges', {
      method: 'POST',
      body: { badges },
    }),
};
