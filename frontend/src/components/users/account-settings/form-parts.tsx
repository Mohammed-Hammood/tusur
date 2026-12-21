"use client";
import { useTranslation } from "react-i18next";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/shared/shadcn-ui";
import { USERS_NAMESPACE } from "./users-namespace";

/** Error of the whole request (the field errors are shown under their fields). */
export function FormAlert({ errorKey }: { errorKey: string | null }) {
    const { t } = useTranslation(USERS_NAMESPACE);
    if (!errorKey) return null;

    return (
        <div
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
        >
            {t(errorKey, { defaultValue: errorKey })}
        </div>
    );
}

export function SubmitButton({ isLoading }: { isLoading: boolean }) {
    const { t } = useTranslation(USERS_NAMESPACE);

    return (
        <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="me-2 size-4 animate-spin" />}
            {t(isLoading ? "saving" : "save")}
        </Button>
    );
}
