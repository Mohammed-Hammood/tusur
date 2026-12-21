"use client";
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/components/shared/hooks";
import { Button } from "@/components/shared/shadcn-ui";
import { AUTH_NAMESPACE } from "@/components/shared/auth-field";
import { logoutUser } from "../actions";

export type LogoutFormPropsT = {
    onClose: () => void;
};

/** Asks the visitor to confirm the logout. */
export function LogoutForm({ onClose }: LogoutFormPropsT): JSX.Element {
    const { t } = useTranslation(AUTH_NAMESPACE);
    const { logout, token } = useAuth();

    const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        // the token stops working on the server too (not only forgotten by this browser)
        void logoutUser(token);
        logout();
        onClose();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 p-4">
            <p>{t("logout_confirm")}</p>
            <Button type="submit" variant="destructive">
                {t("logout")}
            </Button>
        </form>
    );
}
