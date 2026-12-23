"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ComponentType, type ReactNode } from "react";

/** What an auth modal that the app layer gives to the provider receives (the typed modals of the auth mini-app). */
export type AuthModalPropsT = {
    open: boolean;
    onClose: () => void;
};

type AuthModalNameT = "auth" | "login" | "logout";

type AuthModalsContextT = {
    /** Login and register tabs. */
    openAuth: () => void;
    /** Login only. */
    openLogin: () => void;
    openLogout: () => void;
};

// Without a provider the buttons do nothing (e.g. in a test that renders one component alone).
const NOOP = (): void => undefined;
const AuthModalsContext = createContext<AuthModalsContextT>({ openAuth: NOOP, openLogin: NOOP, openLogout: NOOP });

type AuthModalsProviderPropsT = {
    /**
     * The modals belong to the auth mini-app, and shared code must not import a mini-app:
     * the layout (ClientComponents) passes them in, the same way it does for the sidebar.
     */
    AuthModal?: ComponentType<AuthModalPropsT>;
    LoginModal?: ComponentType<AuthModalPropsT>;
    LogoutModal?: ComponentType<AuthModalPropsT>;
    children: ReactNode;
};

/** Keeps which auth modal is open, so a header button, a "login required" card or a favorites button can open it. */
export function AuthModalsProvider({ AuthModal, LoginModal, LogoutModal, children }: AuthModalsProviderPropsT): JSX.Element {
    const [opened, setOpened] = useState<AuthModalNameT | null>(null);

    const close = useCallback(() => setOpened(null), []);
    const value = useMemo<AuthModalsContextT>(
        () => ({
            openAuth: () => setOpened("auth"),
            openLogin: () => setOpened("login"),
            openLogout: () => setOpened("logout"),
        }),
        [],
    );

    return (
        <AuthModalsContext.Provider value={value}>
            {children}
            {AuthModal && <AuthModal open={opened === "auth"} onClose={close} />}
            {LoginModal && <LoginModal open={opened === "login"} onClose={close} />}
            {LogoutModal && <LogoutModal open={opened === "logout"} onClose={close} />}
        </AuthModalsContext.Provider>
    );
}

export const useAuthModals = (): AuthModalsContextT => useContext(AuthModalsContext);
