import type { TodoItem, TodoTag } from '../types/planner.types';
import { apiRequest } from './apiClient';

export const todoService = {
  getTodos: () => apiRequest<{ success: boolean; todos: TodoItem[] }>('/api/todos'),

  createTodo: (payload: { text: string; tag: TodoTag }) =>
    apiRequest<{ success: boolean; todo: TodoItem }>('/api/todos', {
      method: 'POST',
      body: payload,
    }),

  toggleTodo: (todoId: string, doneDate: string) =>
    apiRequest<{ success: boolean; todo: TodoItem }>(`/api/todos/${todoId}/toggle`, {
      method: 'PATCH',
      body: { doneDate },
    }),

  deleteTodo: (todoId: string) =>
    apiRequest<{ success: boolean }>(`/api/todos/${todoId}`, {
      method: 'DELETE',
    }),
};
