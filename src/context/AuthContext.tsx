'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  OtpPurpose,
  PublicUser,
  TravellerPreferences,
  TravellerProfile,
} from '@/lib/auth/types';

export interface AuthActionResult {
  ok: boolean;
  code?: string;
  field?: string;
  message?: string;
  user?: PublicUser | null;
  devOtpPreview?: string;
  emailSent?: boolean;
  emailNotice?: string;
  resetToken?: string | null;
  expiresInSec?: number;
}

interface AuthContextValue {
  user: PublicUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  pendingOtpTarget: { identifier: string; purpose: OtpPurpose; devOtpPreview?: string } | null;
  setPendingOtpTarget: (
    target: { identifier: string; purpose: OtpPurpose; devOtpPreview?: string } | null
  ) => void;
  refreshUser: () => Promise<PublicUser | null>;
  login: (params: {
    identifier: string;
    password: string;
    rememberMe?: boolean;
  }) => Promise<AuthActionResult>;
  register: (params: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<AuthActionResult>;
  sendOtp: (params: {
    identifier: string;
    purpose: OtpPurpose;
  }) => Promise<AuthActionResult>;
  verifyOtp: (params: {
    identifier: string;
    code: string;
    purpose: OtpPurpose;
    rememberMe?: boolean;
  }) => Promise<AuthActionResult>;
  forgotPassword: (identifier: string) => Promise<AuthActionResult>;
  resetPassword: (params: {
    resetToken: string;
    newPassword: string;
  }) => Promise<AuthActionResult>;
  updateProfile: (updates: {
    fullName?: string;
    phone?: string;
    avatarUrl?: string | null;
    onboardingCompleted?: boolean;
    profile?: Partial<TravellerProfile>;
    preferences?: Partial<TravellerPreferences>;
  }) => Promise<AuthActionResult>;
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<AuthActionResult>;
  logout: () => Promise<void>;
  logoutAllDevices: () => Promise<void>;
  deleteAccount: (confirmPassword: string) => Promise<AuthActionResult>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingOtpTarget, setPendingOtpTarget] = useState<{
    identifier: string;
    purpose: OtpPurpose;
    devOtpPreview?: string;
  } | null>(null);

  const refreshUser = useCallback(async (): Promise<PublicUser | null> => {
    try {
      const res = await fetch('/api/auth/me', {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
      });
      if (!res.ok) {
        setUser(null);
        return null;
      }
      const data = await res.json();
      const loadedUser: PublicUser | null = data?.user || null;
      setUser(loadedUser);
      return loadedUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async (params: {
      identifier: string;
      password: string;
      rememberMe?: boolean;
    }): Promise<AuthActionResult> => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(params),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            ok: false,
            code: data.code,
            message: data.message || 'Sign in failed.',
          };
        }
        setUser(data.user || null);
        return { ok: true, user: data.user || null };
      } catch {
        return {
          ok: false,
          code: 'NETWORK_ERROR',
          message: 'Network error while signing in. Check your connection and try again.',
        };
      }
    },
    []
  );

  const register = useCallback(
    async (params: {
      fullName: string;
      email: string;
      phone: string;
      password: string;
    }): Promise<AuthActionResult> => {
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(params),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            ok: false,
            code: data.code,
            field: data.field,
            message: data.message || 'Unable to create account.',
          };
        }
        setUser(data.user || null);
        setPendingOtpTarget({
          identifier: data.user?.email || params.email,
          purpose: 'signup',
          devOtpPreview: data.devOtpPreview,
        });
        return {
          ok: true,
          user: data.user || null,
          devOtpPreview: data.devOtpPreview,
          emailSent: data.emailSent,
          emailNotice: data.emailNotice,
        };
      } catch {
        return {
          ok: false,
          code: 'NETWORK_ERROR',
          message: 'Network error during registration. Please retry.',
        };
      }
    },
    []
  );

  const sendOtp = useCallback(
    async (params: {
      identifier: string;
      purpose: OtpPurpose;
    }): Promise<AuthActionResult> => {
      try {
        const res = await fetch('/api/auth/otp/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(params),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            ok: false,
            code: data.code,
            message: data.message || 'Unable to send OTP.',
          };
        }
        setPendingOtpTarget({
          identifier: params.identifier,
          purpose: params.purpose,
          devOtpPreview: data.devOtpPreview,
        });
        return {
          ok: true,
          devOtpPreview: data.devOtpPreview,
          emailSent: data.emailSent,
          emailNotice: data.emailNotice,
          expiresInSec: data.expiresInSec,
        };
      } catch {
        return {
          ok: false,
          code: 'NETWORK_ERROR',
          message: 'Unable to send verification code right now.',
        };
      }
    },
    []
  );

  const verifyOtp = useCallback(
    async (params: {
      identifier: string;
      code: string;
      purpose: OtpPurpose;
      rememberMe?: boolean;
    }): Promise<AuthActionResult> => {
      try {
        const res = await fetch('/api/auth/otp/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(params),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            ok: false,
            code: data.code,
            message: data.message || 'OTP verification failed.',
          };
        }
        if (data.user) {
          setUser(data.user);
        }
        return {
          ok: true,
          user: data.user || null,
          resetToken: data.resetToken || null,
        };
      } catch {
        return {
          ok: false,
          code: 'NETWORK_ERROR',
          message: 'Network error while verifying OTP.',
        };
      }
    },
    []
  );

  const forgotPassword = useCallback(
    async (identifier: string): Promise<AuthActionResult> => {
      try {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            ok: false,
            code: data.code,
            message: data.message || 'Could not process reset request.',
          };
        }
        setPendingOtpTarget({
          identifier,
          purpose: 'reset',
          devOtpPreview: data.devOtpPreview,
        });
        return {
          ok: true,
          message: data.message,
          devOtpPreview: data.devOtpPreview,
          expiresInSec: data.expiresInSec,
        };
      } catch {
        return {
          ok: false,
          code: 'NETWORK_ERROR',
          message: 'Network error. Check your connection and try again.',
        };
      }
    },
    []
  );

  const resetPassword = useCallback(
    async (params: {
      resetToken: string;
      newPassword: string;
    }): Promise<AuthActionResult> => {
      try {
        const res = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            ok: false,
            code: data.code,
            message: data.message || 'Unable to update password.',
          };
        }
        setUser(null);
        return { ok: true, message: data.message };
      } catch {
        return {
          ok: false,
          code: 'NETWORK_ERROR',
          message: 'Network error while resetting password.',
        };
      }
    },
    []
  );

  const updateProfile = useCallback(
    async (updates: {
      fullName?: string;
      phone?: string;
      avatarUrl?: string | null;
      onboardingCompleted?: boolean;
      profile?: Partial<TravellerProfile>;
      preferences?: Partial<TravellerPreferences>;
    }): Promise<AuthActionResult> => {
      try {
        const res = await fetch('/api/auth/profile', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(updates),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            ok: false,
            code: data.code,
            message: data.message || 'Failed to save changes.',
          };
        }
        setUser(data.user || null);
        return { ok: true, user: data.user || null };
      } catch {
        return {
          ok: false,
          code: 'NETWORK_ERROR',
          message: 'Network error while saving profile.',
        };
      }
    },
    []
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<AuthActionResult> => {
      try {
        const res = await fetch('/api/auth/change-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ currentPassword, newPassword }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return { ok: false, message: data.message || 'Unable to change password.' };
        }
        return { ok: true, message: data.message };
      } catch {
        return { ok: false, message: 'Network error while updating password.' };
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } finally {
      setUser(null);
      setPendingOtpTarget(null);
    }
  }, []);

  const logoutAllDevices = useCallback(async () => {
    try {
      await fetch('/api/auth/logout-all', { method: 'POST', credentials: 'include' });
    } finally {
      setUser(null);
      setPendingOtpTarget(null);
    }
  }, []);

  const deleteAccount = useCallback(
    async (confirmPassword: string): Promise<AuthActionResult> => {
      try {
        const res = await fetch('/api/auth/account', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ password: confirmPassword }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return { ok: false, message: data.message || 'Could not delete account.' };
        }
        setUser(null);
        return { ok: true, message: data.message };
      } catch {
        return { ok: false, message: 'Network error while deleting account.' };
      }
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        pendingOtpTarget,
        setPendingOtpTarget,
        refreshUser,
        login,
        register,
        sendOtp,
        verifyOtp,
        forgotPassword,
        resetPassword,
        updateProfile,
        changePassword,
        logout,
        logoutAllDevices,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
