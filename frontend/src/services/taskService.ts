import type { ScheduledTask, ScheduleType } from '../types/planner.types';
import { apiRequest } from './apiClient';

export interface CreateTaskPayload {
  name: string;
  color: string;
  scheduleType: ScheduleType;
  daysOfWeek: number[];
  specificDate: string;
}

export const taskService = {
  // Fetch both active and archived (soft-deleted) tasks so history renders properly
  getTasks: () => apiRequest<{ success: boolean; tasks: ScheduledTask[] }>('/api/tasks'),

  // Create a Daily, Custom Days, or Specific Date task
  createTask: (payload: CreateTaskPayload) =>
    apiRequest<{ success: boolean; task: ScheduledTask }>('/api/tasks', {
      method: 'POST',
      body: payload,
    }),

  // Soft-delete task (keeps all past & today completion records intact)
  softDeleteTask: (taskId: string) =>
    apiRequest<{ success: boolean; task: ScheduledTask }>(`/api/tasks/${taskId}/archive`, {
      method: 'PATCH',
    }),

  // Restore an archived task back to the active schedule
  restoreTask: (taskId: string) =>
    apiRequest<{ success: boolean; task: ScheduledTask }>(`/api/tasks/${taskId}/restore`, {
      method: 'PATCH',
    }),
};
