"use client";

import { ReactNode, useState } from "react";
import { createAuthStore, createSettingsStore, AuthStoreProvider, SettingsStoreProvider, type InitialAuthT } from "@/shared/store";

/**
 * Creates the stores that the server fills: the settings (read from the cookie) and the logged in user
 * (loaded with the token of the cookie). The server and the browser get the same values, so there is no
 * second render with other values (no "logged out" flash).
 */
export default function StoreProvider({ settings, auth, children }: { settings: SettingsT; auth: InitialAuthT; children: ReactNode }) {
    const [settingsStore] = useState(() => createSettingsStore(settings));
    const [authStore] = useState(() => createAuthStore(auth));
    return <SettingsStoreProvider value={settingsStore}>
        <AuthStoreProvider value={authStore}>
            {children}
        </AuthStoreProvider>
    </SettingsStoreProvider>;
}
