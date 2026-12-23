"use client";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button, Form } from "@/components/shared/shadcn-ui";
import { AuthField, AUTH_NAMESPACE, getAuthErrorKey, toTranslationKey } from "@/components/shared/auth-field";
import { confirmPasswordReset, PasswordResetError, requestPasswordReset } from "../actions";
import { ResetConfirmSchema, ResetRequestSchema, type ResetConfirmT, type ResetRequestT } from "./model";

/** Seconds before "Resend code" can be pressed again. */
const RESEND_COOLDOWN = 60;

type Props = {
    /** Prefills the email (what the visitor already typed in the login form). */
    defaultEmail?: string;
    /** Back to the login form, with the email typed here. */
    onBack: (email: string) => void;
    /** The password was changed: back to the login form with this email. */
    onDone: (email: string) => void;
};

const errorKey = (error: unknown): string =>
    error instanceof PasswordResetError ? error.code : getAuthErrorKey(error);

const FormAlert = ({ messageKey, tone = "error" }: { messageKey: string; tone?: "error" | "info" }) => {
    const { t } = useTranslation(AUTH_NAMESPACE);
    return (
        <div
            role={tone === "error" ? "alert" : "status"}
            className={
                tone === "error"
                    ? "rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
                    : "rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-sm"
            }
        >
            {t(messageKey)}
        </div>
    );
};

/** "Forgot password?": asks for the email, then for the emailed code and the new password. */
export function ForgotPasswordForm({ defaultEmail = "", onBack, onDone }: Props) {
    const [email, setEmail] = useState<string | null>(null);

    return email === null ? (
        <RequestStep defaultEmail={defaultEmail} onSent={setEmail} onBack={onBack} />
    ) : (
        <ConfirmStep email={email} onChangeEmail={() => setEmail(null)} onBack={() => onBack(email)} onDone={onDone} />
    );
}

function RequestStep({ defaultEmail, onSent, onBack }: { defaultEmail: string; onSent: (email: string) => void; onBack: (email: string) => void }) {
    const { t } = useTranslation(AUTH_NAMESPACE);
    const [formErrorKey, setFormErrorKey] = useState<string | null>(null);

    const form = useForm<ResetRequestT>({
        resolver: zodResolver(ResetRequestSchema),
        defaultValues: { email: defaultEmail },
    });

    const { mutate, isPending: isLoading } = useMutation({
        mutationFn: ({ email }: ResetRequestT) => requestPasswordReset(email),
        retry: 0,
        onMutate: () => setFormErrorKey(null),
        onSuccess: (_, { email }) => onSent(email),
        onError: (error) => setFormErrorKey(errorKey(error)),
    });

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => mutate(data))} noValidate aria-busy={isLoading} className="space-y-4 p-4">
                <header className="space-y-1">
                    <h2 className="text-lg font-semibold leading-none tracking-tight">{t("reset_request_title")}</h2>
                    <p className="text-sm text-muted-foreground">{t("reset_request_subtitle")}</p>
                </header>

                {formErrorKey && <FormAlert messageKey={formErrorKey} />}

                <AuthField
                    control={form.control}
                    name="email"
                    label="email"
                    placeholder="email_placeholder"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoFocus
                    disabled={isLoading}
                />

                <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading && <Loader2 className="me-2 size-4 animate-spin" />}
                    {t(isLoading ? "sending_code" : "send_code")}
                </Button>

                <p className="text-center text-sm">
                    <Button type="button" variant="link" className="h-auto p-0" disabled={isLoading} onClick={() => onBack(form.getValues("email").trim())}>
                        {t("back_to_login")}
                    </Button>
                </p>
            </form>
        </Form>
    );
}

function ConfirmStep({ email, onChangeEmail, onBack, onDone }: { email: string; onChangeEmail: () => void; onBack: () => void; onDone: (email: string) => void }) {
    const { t, i18n } = useTranslation(AUTH_NAMESPACE);
    const [formErrorKey, setFormErrorKey] = useState<string | null>(null);
    const [noticeKey, setNoticeKey] = useState<string | null>(null);
    const [cooldown, setCooldown] = useState(RESEND_COOLDOWN);

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
        return () => clearTimeout(timer);
    }, [cooldown]);

    const form = useForm<ResetConfirmT>({
        resolver: zodResolver(ResetConfirmSchema),
        defaultValues: { code: "", new_password: "", confirm_password: "" },
    });

    const resend = useMutation({
        mutationFn: () => requestPasswordReset(email),
        retry: 0,
        onMutate: () => {
            setFormErrorKey(null);
            setNoticeKey(null);
        },
        onSuccess: () => {
            setNoticeKey("code_resent");
            setCooldown(RESEND_COOLDOWN);
            form.resetField("code");
            form.setFocus("code");
        },
        onError: (error) => setFormErrorKey(errorKey(error)),
    });

    const confirm = useMutation({
        mutationFn: ({ code, new_password }: ResetConfirmT) => confirmPasswordReset({ email, code, new_password }),
        retry: 0,
        onMutate: () => {
            setFormErrorKey(null);
            setNoticeKey(null);
        },
        onSuccess: () => onDone(email),
        onError: (error) => {
            const fields = error instanceof PasswordResetError ? error.fields : {};
            let firstField: "code" | "new_password" | null = null;
            for (const name of ["code", "new_password"] as const) {
                const message = fields[name];
                if (!message) continue;
                // Known messages are translated ("new_password_this_password_is_too_common"), the others shown as sent.
                const key = name === "code" ? message : `${name}_${toTranslationKey(message)}`;
                form.setError(name, { type: "server", message: i18n.exists(key, { ns: AUTH_NAMESPACE }) ? key : message });
                firstField ??= name;
            }
            if (firstField) {
                if (firstField === "code") form.resetField("code", { keepError: true });
                form.setFocus(firstField);
            } else {
                setFormErrorKey(errorKey(error));
            }
        },
    });

    const isLoading = confirm.isPending || resend.isPending;

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => confirm.mutate(data))} noValidate aria-busy={isLoading} className="space-y-4 p-4">
                <header className="space-y-1">
                    <h2 className="text-lg font-semibold leading-none tracking-tight">{t("reset_confirm_title")}</h2>
                    <p className="text-sm text-muted-foreground">
                        {t("reset_code_sent", { email })}{" "}
                        <Button type="button" variant="link" className="h-auto p-0 text-sm" disabled={isLoading} onClick={onChangeEmail}>
                            {t("change_email")}
                        </Button>
                    </p>
                </header>

                {formErrorKey && <FormAlert messageKey={formErrorKey} />}
                {noticeKey && <FormAlert messageKey={noticeKey} tone="info" />}

                <AuthField
                    control={form.control}
                    name="code"
                    label="code"
                    placeholder="code_placeholder"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    autoFocus
                    disabled={isLoading}
                />
                <AuthField
                    control={form.control}
                    name="new_password"
                    label="new_password"
                    placeholder="new_password_placeholder"
                    hint="password_hint"
                    type="password"
                    autoComplete="new-password"
                    maxLength={30}
                    disabled={isLoading}
                />
                <AuthField
                    control={form.control}
                    name="confirm_password"
                    label="confirm_password"
                    placeholder="confirm_password_placeholder"
                    type="password"
                    autoComplete="new-password"
                    maxLength={30}
                    disabled={isLoading}
                />

                <Button type="submit" className="w-full" disabled={isLoading}>
                    {confirm.isPending && <Loader2 className="me-2 size-4 animate-spin" />}
                    {t(confirm.isPending ? "resetting_password" : "submit_reset")}
                </Button>

                <div className="flex items-center justify-between gap-2 text-sm">
                    <Button type="button" variant="link" className="h-auto p-0" disabled={isLoading} onClick={onBack}>
                        {t("back_to_login")}
                    </Button>
                    <Button
                        type="button"
                        variant="link"
                        className="h-auto p-0"
                        disabled={isLoading || cooldown > 0}
                        onClick={() => resend.mutate()}
                    >
                        {resend.isPending && <Loader2 className="me-1 size-3 animate-spin" />}
                        {cooldown > 0 ? t("resend_code_in", { seconds: cooldown }) : t("resend_code")}
                    </Button>
                </div>
            </form>
        </Form>
    );
}
