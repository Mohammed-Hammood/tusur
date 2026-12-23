"use client";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { Button, Input, Label } from "@/components/shared/shadcn-ui";
import { RandomCharactersVerification, type RandomCharactersT } from "@/components/shared/random-characters-verification";
import { deleteAccount, type DeleteAccountInput } from "../actions";
import { USERS_NAMESPACE } from "./users-namespace";

const CONFIRMATION_CHARACTERS = 20;

/** Translation keys (users.json) of what the account deletion removes. */
const DELETED_ITEMS = [
    "delete_account_personal_info",
    "delete_account_posts",
    "delete_account_favorites",
    "delete_account_images",
    "delete_account_trackers",
] as const;

const INITIAL_VERIFICATION: RandomCharactersT = { code: "", input: "", verified: false };

export type DeleteAccountFormPropsT = {
    onClose: () => void;
};

/** Lists what will be lost, asks the visitor to confirm, then deletes the account. Texts live in users.json. */
export function DeleteAccountForm({ onClose }: DeleteAccountFormPropsT): JSX.Element {
    const { t } = useTranslation(USERS_NAMESPACE);
    const { token, logout } = useAuth();
    const handleError = useApiErrorHandler();
    const [verification, setVerification] = useState<RandomCharactersT>(INITIAL_VERIFICATION);
    // the API asks for the password: only the owner of the account can delete it
    const [password, setPassword] = useState("");

    const { mutate, isPending: loading } = useMutation({
        mutationKey: ["users", "delete-account"],
        mutationFn: (input: DeleteAccountInput) => deleteAccount(input, token),
        retry: 0,
        onSuccess: (): void => {
            logout();
            onClose();
        },
        onError: handleError, // shows the server's message if the deletion fails
    });

    const canSubmit = verification.verified && password.length > 0 && !loading;

    const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();
        if (!canSubmit) return;

        mutate({ password });
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-2">
            <div className="flex flex-col gap-2 text-sm">
                <p>{t("delete_account_warning")}</p>
                <ul className="list-disc space-y-1 ps-6">
                    {DELETED_ITEMS.map((key) => (
                        <li key={key}>{t(key)}</li>
                    ))}
                </ul>
                <p className="font-medium">{t("delete_account_question")}</p>
            </div>

            <RandomCharactersVerification charactersNumber={CONFIRMATION_CHARACTERS} onChange={setVerification} />

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="delete-account-password">{t("current_password")}</Label>
                <Input
                    id="delete-account-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                />
            </div>

            <div className="flex gap-2">
                <Button type="submit" variant="destructive" disabled={!canSubmit}>
                    {t("delete_account_confirm")}
                </Button>
                <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
                    {t("cancel")}
                </Button>
            </div>
        </form>
    );
}
