"use client";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/components/shared/hooks";
import { getAuthErrorKey, getServerMessage, toTranslationKey } from "@/components/shared/auth-field";
import type { ProfileUpdateResponse } from "../actions";
import { USERS_NAMESPACE } from "../account-settings/users-namespace";

type Options<TValues> = {
    /** Used as the react-query mutation key: ["profile", name] */
    name: string;
    request: (values: TValues) => Promise<ProfileUpdateResponse>;
    onClose: () => void;
};

/**
 * Shared by the forms of the settings page: sends the request, stores the updated profile
 * and calls `onClose` (the page shows "Saved"). A failed request is exposed as a translation key (or the raw server message).
 */
export function useProfileMutation<TValues>({ name, request, onClose }: Options<TValues>) {
    const { login, logout } = useAuth();
    const { i18n } = useTranslation(USERS_NAMESPACE);
    const [errorKey, setErrorKey] = useState<string | null>(null);

    const { mutate, isPending } = useMutation({
        mutationKey: ["profile", name],
        mutationFn: request,
        retry: 0,
        onMutate: () => setErrorKey(null),
        onSuccess: (data) => {
            login(data);
            onClose();
        },
        onError: (error: unknown) => {
            if ((error as { status?: number })?.status === 401) {
                setErrorKey("session_expired");
                logout();
                return;
            }

            const message = getServerMessage(error);
            if (message) {
                const key = toTranslationKey(message);
                // Messages we have no translation for are shown as the server sent them
                setErrorKey(i18n.exists(key, { ns: USERS_NAMESPACE }) ? key : message);
                return;
            }

            setErrorKey(getAuthErrorKey(error));
        },
    });

    return { mutate, isPending, errorKey };
}
