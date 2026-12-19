import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { setAuthToken, setUnauthorizedHandler } from '../services/apiClient';
import { authService } from '../services/authService';
import type { UserData } from '../types/auth.types';

interface AuthContextValue {
  isLoggedin: boolean;
  isCheckingAuth: boolean;
  userData: UserData | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshUserData: () => Promise<void>;
  sendVerificationOtp: () => Promise<boolean>;
  verifyEmailOtp: (otp: string) => Promise<boolean>;
  updateProfile: (updates: {
    name?: string;
    avatar?: string;
    customPhoto?: string | null;
    diaryTitle?: string;
  }) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoggedin, setIsLoggedin] = useState<boolean>(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(true);
  const [userData, setUserData] = useState<UserData | null>(null);

  const clearSession = useCallback(() => {
    setAuthToken(null);
    setIsLoggedin(false);
    setUserData(null);
  }, []);

  // Automatically log out if any protected API call returns 401 Unauthorized
  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession();
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const refreshUserData = useCallback(async () => {
    try {
      const res = await authService.getUserData();
      if (res.success && res.userData) {
        setUserData(res.userData);
        setIsLoggedin(true);
      }
    } catch {
      clearSession();
    }
  }, [clearSession]);

  // Verify existing JWT cookie on initial app load
  useEffect(() => {
    let mounted = true;
    const bootstrapAuth = async () => {
      try {
        const authRes = await authService.checkAuth();
        if (mounted && authRes.success) {
          const userRes = await authService.getUserData();
          if (mounted && userRes.success && userRes.userData) {
            setUserData(userRes.userData);
            setIsLoggedin(true);
          }
        }
      } catch {
        if (mounted) clearSession();
      } finally {
        if (mounted) setIsCheckingAuth(false);
      }
    };
    void bootstrapAuth();
    return () => {
      mounted = false;
    };
  }, [clearSession]);

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<boolean> => {
      try {
        const res = await authService.register({ name, email, password });
        if (res.success && res.userData) {
          if (res.token) setAuthToken(res.token);
          setUserData(res.userData);
          setIsLoggedin(true);
          toast.success(`Welcome to Dear Becoming, ${res.userData.name}!`);
          return true;
        }
        toast.error(res.message || 'Could not create account.');
        return false;
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Sign up failed.');
        return false;
      }
   },
    []);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    try {
      const res = await authService.login({ email, password });
      if (res.success && res.userData) {
        if (res.token) setAuthToken(res.token);
        setUserData(res.userData);
        setIsLoggedin(true);
        toast.success(`Welcome back, ${res.userData.name}!`);
        return true;
      }
      toast.error(res.message || 'Invalid credentials.');
      return false;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Sign in failed.');
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local session even if the network request fails
    } finally {
      clearSession();
      toast.info('Signed out safely. See you soon!');
    }
  }, [clearSession]);

  const sendVerificationOtp = useCallback(async (): Promise<boolean> => {
    try {
      const res = await authService.sendVerifyOtp();
      if (res.success) {
        toast.success(res.message || 'Verification OTP sent to your email.');
        return true;
      }
      toast.error(res.message || 'Could not send OTP.');
      return false;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to send verification OTP.');
      return false;
    }
  }, []);

  const verifyEmailOtp = useCallback(
    async (otp: string): Promise<boolean> => {
      try {
        const res = await authService.verifyAccount(otp);
        if (res.success) {
          toast.success(res.message || 'Email verified successfully!');
          await refreshUserData();
          return true;
        }
        toast.error(res.message || 'Invalid OTP.');
        return false;
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Verification failed.');
        return false;
      }
    },
    [refreshUserData]
  );

  const updateProfile = useCallback(
    async (updates: {
      name?: string;
      avatar?: string;
      customPhoto?: string | null;
      diaryTitle?: string;
    }): Promise<boolean> => {
      try {
        const res = await authService.updateProfile(updates);
        if (res.success && res.userData) {
          setUserData(res.userData);
          if (updates.name !== undefined || updates.avatar !== undefined || updates.customPhoto !== undefined) {
            toast.success('Profile updated!');
          }
          return true;
        }
        toast.error(res.message || 'Could not update profile.');
        return false;
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Could not update profile.');
        return false;
      }
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        isLoggedin,
        isCheckingAuth,
        userData,
        login,
        register,
        logout,
        refreshUserData,
        sendVerificationOtp,
        verifyEmailOtp,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
