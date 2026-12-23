"use client";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/components/shared/hooks";
import { Button, Form } from "@/components/shared/shadcn-ui";
import { AuthField, AUTH_NAMESPACE, getAuthErrorKey } from "@/components/shared/auth-field";
import { loginUser } from "../actions";
import { LoginUserSchema, type LoginUserT } from "./model";

type Props = {
    onClose: () => void;
    /** Shown as a "Don't have an account?" link when the form lives inside the auth tabs */
    onSwitchForm?: () => void;
    /** Shown as a "Forgot password?" link; gets the email typed so far */
    onForgotPassword?: (email: string) => void;
    /** Prefills the email (e.g. coming back from the password reset) */
    defaultEmail?: string;
    /** Translation key of a message shown above the fields (e.g. "password_reset_done") */
    noticeKey?: string | null;
};

// Development convenience: set these in .env.local to get the form prefilled. Never used in production builds.
const isDev = process.env.NODE_ENV === "development";
const DEV_EMAIL = isDev ? process.env.NEXT_PUBLIC_DEV_LOGIN_EMAIL ?? "" : "";
const DEV_PASSWORD = isDev ? process.env.NEXT_PUBLIC_DEV_LOGIN_PASSWORD ?? "" : "";

export function LoginForm({ onClose, onSwitchForm, onForgotPassword, defaultEmail, noticeKey }: Props) {
    const { login } = useAuth();
    const queryClient = useQueryClient();
    const { t } = useTranslation(AUTH_NAMESPACE);
    const [formErrorKey, setFormErrorKey] = useState<string | null>(null);

    const form = useForm<LoginUserT>({
        resolver: zodResolver(LoginUserSchema),
        defaultValues: {
            email: defaultEmail || DEV_EMAIL,
            password: DEV_PASSWORD,
        },
    });

    const { mutate, isPending: isLoading } = useMutation({
        mutationKey: ["AUTH"],
        mutationFn: (data: LoginUserT) => loginUser(data),
        retry: 0,
        onMutate: () => setFormErrorKey(null),
        onSuccess: (data) => {
            queryClient.setQueryData(["AUTH"], data);
            login(data);
            onClose();
        },
        onError: (error) => {
            setFormErrorKey(getAuthErrorKey(error));
            form.resetField("password", { defaultValue: "" });
            form.setFocus("password");
        },
    });

    const onSubmit = (data: LoginUserT) => mutate(data);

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
                        {t("login_title")}
                    </h2>
                    <p className="text-sm text-muted-foreground">{t("login_subtitle")}</p>
                </header>

                {formErrorKey && (
                    <div
                        role="alert"
                        className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
                    >
                        {t(formErrorKey)}
                    </div>
                )}

                {noticeKey && !formErrorKey && (
                    <div role="status" className="rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-sm">
                        {t(noticeKey)}
                    </div>
                )}

                <AuthField
                    control={form.control}
                    name="email"
                    label="email"
                    placeholder="email_placeholder"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoFocus={!defaultEmail}
                    disabled={isLoading}
                />
                <AuthField
                    control={form.control}
                    name="password"
                    label="password"
                    placeholder="password_placeholder"
                    type="password"
                    autoComplete="current-password"
                    autoFocus={!!defaultEmail}
                    disabled={isLoading}
                />
                {onForgotPassword && (
                    <div className="-mt-2 text-end">
                        <Button
                            type="button"
                            variant="link"
                            className="h-auto p-0 text-sm"
                            disabled={isLoading}
                            onClick={() => onForgotPassword(form.getValues("email").trim())}
                        >
                            {t("forgot_password")}
                        </Button>
                    </div>
                )}

                <div className="flex gap-2 pt-1">
                    <Button type="submit" className="flex-1" disabled={isLoading}>
                        {isLoading && <Loader2 className="me-2 size-4 animate-spin" />}
                        {t(isLoading ? "logging_in" : "submit_login")}
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        disabled={isLoading}
                        onClick={() => {
                            form.reset({ email: "", password: "" });
                            setFormErrorKey(null);
                        }}
                    >
                        {t("reset_form")}
                    </Button>
                </div>

                {onSwitchForm && (
                    <p className="text-center text-sm text-muted-foreground">
                        {t("no_account_yet")}{" "}
                        <Button
                            type="button"
                            variant="link"
                            className="h-auto p-0"
                            onClick={onSwitchForm}
                        >
                            {t("register")}
                        </Button>
                    </p>
                )}
            </form>
        </Form>
    );
}
