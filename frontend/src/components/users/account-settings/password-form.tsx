"use client";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useAuth } from "@/components/shared/hooks";
import { Button, Form } from "@/components/shared/shadcn-ui";
import {
    AuthField,
    getAuthErrorKey,
    getServerMessage,
    toTranslationKey,
} from "@/components/shared/auth-field";
import { changePassword } from "../actions";
import { ChangePasswordSchema, type ChangePasswordT } from "./password-model";
import { USERS_NAMESPACE } from "./users-namespace";

export type PasswordFormPropsT = {
    onClose: () => void;
};

const OLD_PASSWORD_ERROR_KEY = "old_password_is_not_correct";

/** Asks for the old password and a new one. Texts live in users.json. */
export function PasswordForm({ onClose }: PasswordFormPropsT): JSX.Element {
    const { logout, token } = useAuth();
    const { t, i18n } = useTranslation(USERS_NAMESPACE);
    const [formErrorKey, setFormErrorKey] = useState<string | null>(null);
    const [isDone, setIsDone] = useState(false);

    const form = useForm<ChangePasswordT>({
        resolver: zodResolver(ChangePasswordSchema),
        defaultValues: {
            old_password: "",
            new_password: "",
            confirm_password: "",
        },
    });

    const { mutate, isPending: isLoading } = useMutation({
        mutationKey: ["auth", "change-password"],
        mutationFn: (values: ChangePasswordT) =>
            changePassword({ old_password: values.old_password, new_password: values.new_password }, token),
        retry: 0,
        onMutate: () => setFormErrorKey(null),
        onSuccess: () => {
            form.reset();
            setIsDone(true);
        },
        onError: (error: unknown) => {
            if ((error as { status?: number })?.status === 401) {
                setFormErrorKey("session_expired");
                logout();
                return;
            }

            const message = getServerMessage(error);
            const key = message ? toTranslationKey(message) : "";

            // "Old password is not correct" belongs under the old password field
            if (key === OLD_PASSWORD_ERROR_KEY) {
                form.setError("old_password", { type: "server", message: OLD_PASSWORD_ERROR_KEY });
                form.setFocus("old_password");
                return;
            }

            // Messages we have no translation for are shown as the server sent them
            if (message) {
                setFormErrorKey(i18n.exists(key, { ns: USERS_NAMESPACE }) ? key : message);
                return;
            }

            setFormErrorKey(getAuthErrorKey(error));
        },
    });

    const onSubmit = (values: ChangePasswordT) => mutate(values);

    if (isDone) {
        return (
            <div role="status" className="flex flex-col items-center gap-4 p-6 text-center">
                <CheckCircle2 className="size-12 text-green-600" aria-hidden />
                <div className="space-y-1">
                    <h2 className="text-lg font-semibold leading-none tracking-tight">
                        {t("password_changed_title")}
                    </h2>
                    <p className="text-sm text-muted-foreground">{t("password_changed_message")}</p>
                </div>
                <Button type="button" onClick={onClose}>
                    {t("close")}
                </Button>
            </div>
        );
    }

    return (
        <Form {...form}>
            <form
                onSubmit={form.handleSubmit(onSubmit)}
                noValidate
                aria-busy={isLoading}
                className="space-y-4 p-4"
            >
                <header className="space-y-1">
                    <h2 className="text-lg font-semibold leading-none tracking-tight">
                        {t("change_password")}
                    </h2>
                    <p className="text-sm text-muted-foreground">{t("change_password_subtitle")}</p>
                </header>

                {formErrorKey && (
                    <div
                        role="alert"
                        className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
                    >
                        {t(formErrorKey, { defaultValue: formErrorKey })}
                    </div>
                )}

                <AuthField
                    control={form.control}
                    name="old_password"
                    label="current_password"
                    type="password"
                    autoComplete="current-password"
                    autoFocus
                    disabled={isLoading}
                    ns={USERS_NAMESPACE}
                />
                <AuthField
                    control={form.control}
                    name="new_password"
                    label="new_password"
                    hint="new_password_hint"
                    type="password"
                    autoComplete="new-password"
                    maxLength={30}
                    disabled={isLoading}
                    ns={USERS_NAMESPACE}
                />
                <AuthField
                    control={form.control}
                    name="confirm_password"
                    label="confirm_new_password"
                    type="password"
                    autoComplete="new-password"
                    maxLength={30}
                    disabled={isLoading}
                    ns={USERS_NAMESPACE}
                />

                <div className="flex gap-2 pt-1">
                    <Button type="submit" className="flex-1" disabled={isLoading}>
                        {isLoading && <Loader2 className="me-2 size-4 animate-spin" />}
                        {t(isLoading ? "saving_password" : "submit_change_password")}
                    </Button>
                </div>
            </form>
        </Form>
    );
}
