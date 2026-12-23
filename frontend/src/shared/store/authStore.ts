"use client";

import { createContext, useContext } from "react";
import { createStore, useStore, type StoreApi } from "zustand";
import { AuthenticationTypes, ProfileTypes } from "@/shared/types";

const authorizationName = "Authorization";

function setCookie(value: string, expires: number = 31605000000) {
  if (typeof document !== "undefined") {
    const expire_date = new Date(new Date().getTime() + expires);
    document.cookie = `${authorizationName}=${value}; path=/; expires=${expire_date}`;
  }
}

/** What the server knows about the visitor when the page is rendered (see _providers/load-session.ts). */
export type InitialAuthT = {
  token: string | null;
  profile?: ProfileTypes;
  emailVerified?: boolean;
  /** The server could not check the token (API unreachable): the browser checks it (useSession). */
  checking?: boolean;
};

interface AuthStore extends AuthenticationTypes {
  /** Without `email_verified` the store keeps what it knew (a profile change does not verify anything). */
  login: (payload: {
    profile: ProfileTypes;
    email_verified?: boolean;
    token?: string;
  }) => void;
  logout: () => void;
  setEmailVerification: (value: boolean) => void;
  setUser: (payload: {
    profile: ProfileTypes;
    email_verified?: boolean;
    token?: string;
  }) => void;
  setAuthenticating: (value: boolean) => void;
}

/**
 * One store per request on the server and one per page load in the browser, both created from what the
 * server loaded (`InitialAuthT`), so the first render is already logged in and identical on both sides.
 * A module-level store would be shared by every request on the server.
 */
export const createAuthStore = ({ token, profile, emailVerified, checking }: InitialAuthT) =>
  createStore<AuthStore>((set) => ({
    token,
    isAuthenticated: !!profile,
    isLoading: !!checking,
    emailVerified: emailVerified ?? false,
    isAdmin: profile?.user.is_staff ?? false,
    profile,

    login({ profile, email_verified, token }) {
      set({
        isAuthenticated: true,
        isLoading: false,
        profile,
        ...(email_verified !== undefined ? { emailVerified: email_verified } : {}),
        isAdmin: profile.user.is_staff,
        ...(token ? { token } : {}),
      });
      if (token) setCookie(token);
    },

    logout() {
      setCookie("", -31605000000);
      set({
        token: null,
        isLoading: false,
        profile: undefined,
        isAuthenticated: false,
        emailVerified: false,
        isAdmin: false,
      });
    },

    setEmailVerification(emailVerified) {
      set({ emailVerified });
    },

    setUser({ profile, email_verified, token }) {
      set({
        profile,
        ...(email_verified !== undefined ? { emailVerified: email_verified } : {}),
        isAuthenticated: true,
        isLoading: false,
        isAdmin: profile.user.is_staff,
        ...(token ? { token } : {}),
      });
    },

    setAuthenticating(isLoading) {
      set({ isLoading });
    },
  }));

const AuthStoreContext = createContext<StoreApi<AuthStore> | null>(null);

export const AuthStoreProvider = AuthStoreContext.Provider;

export function useAuthStore(): AuthStore;
export function useAuthStore<T>(selector: (state: AuthStore) => T): T;
export function useAuthStore<T>(selector?: (state: AuthStore) => T) {
  const store = useContext(AuthStoreContext);
  if (!store) throw new Error("useAuthStore must be used inside <StoreProvider>");
  return useStore(store, selector ?? ((state) => state as unknown as T));
}
