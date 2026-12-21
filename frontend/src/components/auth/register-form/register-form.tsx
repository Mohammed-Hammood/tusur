"use client";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/components/shared/hooks";
import { Button, Form } from "@/components/shared/shadcn-ui";
import { AuthField, AUTH_NAMESPACE, getAuthErrorKey, toTranslationKey } from "@/components/shared/auth-field";
import { registerUser } from "../actions";
import { UserRegisterSchema, type UserRegisterT } from "./model";

type Props = {
    onClose: () => void;
    /** Shown as an "Already have an account?" link when the form lives inside the auth tabs */
    onSwitchForm?: () => void;
};

const FIELDS = ["email", "password", "first_name", "last_name"] as const;

export function RegisterForm({ onClose, onSwitchForm }: Props) {
    const { login } = useAuth();
    const { t, i18n } = useTranslation(AUTH_NAMESPACE);
    const [formErrorKey, setFormErrorKey] = useState<string | null>(null);

    const form = useForm<UserRegisterT>({
        resolver: zodResolver(UserRegisterSchema),
        defaultValues: {
            email: "",
            password: "",
            first_name: "",
            last_name: "",
        },
    });

    const { mutate, isPending: isLoading } = useMutation({
        mutationKey: ["auth", "register"],
        mutationFn: (values: UserRegisterT) => registerUser(values),
        onMutate: () => setFormErrorKey(null),
        onSuccess: (data) => {
            login(data);
            onClose();
        },
        onError: (error: unknown) => {
            // The API answers with { field: ["message", ...] }: show each message under its own field.
            const fieldErrors = (error && typeof error === "object" ? error : {}) as Record<string, unknown>;
            let isHandled = false;

            FIELDS.forEach((name) => {
                const messages = fieldErrors[name];
                const message = Array.isArray(messages) ? messages[0] : undefined;
                if (typeof message !== "string") return;

                // "email" + "User with this email address already exists." -> email_user_with_this_email_address_already_exists
                const key = `${name}_${toTranslationKey(message)}`;
                form.setError(name, {
                    type: "server",
                    // Messages we have no translation for are shown as the server sent them
                    message: i18n.exists(key, { ns: AUTH_NAMESPACE }) ? key : message,
                });
                isHandled = true;
            });

            if (isHandled) {
                const firstInvalid = FIELDS.find((name) => form.getFieldState(name).error);
                if (firstInvalid) form.setFocus(firstInvalid);
            } else {
                setFormErrorKey(getAuthErrorKey(error));
            }
        },
    });

    const onSubmit = (values: UserRegisterT) => mutate(values);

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
                        {t("register_title")}
                    </h2>
                    <p className="text-sm text-muted-foreground">{t("register_subtitle")}</p>
                </header>

                {formErrorKey && (
                    <div
                        role="alert"
                        className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
                    >
                        {t(formErrorKey)}
                    </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <AuthField
                        control={form.control}
                        name="first_name"
                        label="first_name"
                        autoComplete="given-name"
                        maxLength={50}
                        autoFocus
                        disabled={isLoading}
                    />
                    <AuthField
                        control={form.control}
                        name="last_name"
                        label="last_name"
                        autoComplete="family-name"
                        maxLength={50}
                        disabled={isLoading}
                    />
                </div>
                <AuthField
                    control={form.control}
                    name="email"
                    label="email"
                    placeholder="email_placeholder"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    disabled={isLoading}
                />
                <AuthField
                    control={form.control}
                    name="password"
                    label="password"
                    placeholder="password_placeholder"
                    hint="password_hint"
                    type="password"
                    autoComplete="new-password"
                    maxLength={30}
                    disabled={isLoading}
                />

                <div className="flex gap-2 pt-1">
                    <Button type="submit" className="flex-1" disabled={isLoading}>
                        {isLoading && <Loader2 className="me-2 size-4 animate-spin" />}
                        {t(isLoading ? "registering" : "submit_register")}
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        disabled={isLoading}
                        onClick={() => {
                            form.reset();
                            setFormErrorKey(null);
                        }}
                    >
                        {t("reset_form")}
                    </Button>
                </div>

                {onSwitchForm && (
                    <p className="text-center text-sm text-muted-foreground">
                        {t("already_have_account")}{" "}
                        <Button
                            type="button"
                            variant="link"
                            className="h-auto p-0"
                            onClick={onSwitchForm}
                        >
                            {t("login")}
                        </Button>
                    </p>
                )}
            </form>
        </Form>
    );
}
