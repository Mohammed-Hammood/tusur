"use client"
import { useCallback } from "react";
import { useAuthStore } from '@/shared/store';
import { ProfileTypes } from "@/shared/types";

/** The logged in user. `login` / `logout` are stable (safe in effect and callback dependencies). */
export const useAuth = () => {
  const state = useAuthStore();
  const storeLogin = state.login;

  // the store saves the token in the cookie
  const login = useCallback((data: { profile: ProfileTypes; token?: string; email_verified?: boolean }) => {
    storeLogin(data);
  }, [storeLogin]);

  return {
    token: state.token,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    emailVerified: state.emailVerified,
    isAdmin: state.isAdmin,
    profile: state.profile,
    login,
    logout: state.logout,
  };
};
