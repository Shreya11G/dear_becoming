import type { AuthResponse } from '../types/auth.types';
import { apiRequest } from './apiClient';

export const authService = {
  // Check whether the current HTTP-only cookie session is valid
  checkAuth: () =>
    apiRequest<{ success: boolean }>('/api/auth/is-auth', {
      skipUnauthorizedRedirect: true,
    }),

  // Fetch authenticated user's profile (name, email, avatar, customPhoto, diaryTitle)
  getUserData: () =>
    apiRequest<AuthResponse>('/api/user/data', {
      skipUnauthorizedRedirect: true,
    }),

  // Create new account & receive JWT cookie
  register: (payload: { name: string; email: string; password: string }) =>
    apiRequest<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: payload,
      skipUnauthorizedRedirect: true,
    }),

  // Sign in with email & password & receive JWT cookie
  login: (payload: { email: string; password: string }) =>
    apiRequest<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: payload,
      skipUnauthorizedRedirect: true,
    }),

  // Clear HTTP-only JWT cookie
  logout: () =>
    apiRequest<{ success: boolean; message?: string }>('/api/auth/logout', {
      method: 'POST',
      skipUnauthorizedRedirect: true,
    }),

  // Send 6-digit verification OTP to registered email
  sendVerifyOtp: () =>
    apiRequest<{ success: boolean; message?: string }>('/api/auth/send-verify-otp', {
      method: 'POST',
    }),

  // Verify email using 6-digit OTP
  verifyAccount: (otp: string) =>
    apiRequest<{ success: boolean; message?: string }>('/api/auth/verify-account', {
      method: 'POST',
      body: { otp },
    }),

  // Request password reset OTP (step 1)
  sendResetOtp: (email: string) =>
    apiRequest<{ success: boolean; message?: string }>('/api/auth/send-reset-otp', {
      method: 'POST',
      body: { email },
      skipUnauthorizedRedirect: true,
    }),

  // Reset password with email + OTP + newPassword (step 3)
  resetPassword: (payload: { email: string; otp: string; newPassword: string }) =>
    apiRequest<{ success: boolean; message?: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: payload,
      skipUnauthorizedRedirect: true,
    }),

  // Update display name, avatar preset, custom DP photo, or editable planner title
  updateProfile: (payload: {
    name?: string;
    avatar?: string;
    customPhoto?: string | null;
    diaryTitle?: string;
  }) =>
    apiRequest<AuthResponse>('/api/user/profile', {
      method: 'PATCH',
      body: payload,
    }),
};
