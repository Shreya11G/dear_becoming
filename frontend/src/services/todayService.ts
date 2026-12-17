import { apiRequest } from './apiClient';

export const todayService = {
  // Toggle a scheduled task's completion status for today
  toggleCompletion: (dateKey: string, taskId: string) =>
    apiRequest<{ success: boolean; dateKey: string; completedTaskIds: string[] }>(
      '/api/today/toggle',
      {
        method: 'POST',
        body: { dateKey, taskId },
      }
    ),
};