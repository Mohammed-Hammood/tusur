"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/shared/hooks";
import { LoginForm } from "../login-form";
import { RegisterForm } from "../register-form";
import { ForgotPasswordForm } from "../forgot-password-form";

export type AuthFormT = "login" | "register" | "forgot_password";

export type AuthFormPropsT = {
    /** The form shown. The modal keeps it, so its title follows the form. */
    form: AuthFormT;
    onSwitchForm: (form: AuthFormT) => void;
    onClose: () => void;
    /** Without it the login form has no "Don't have an account?" link. Default: true. */
    canRegister?: boolean;
};

/**
 * Login, register and "forgot password" in one place: each form has links to switch to the others.
 * The email typed in one form is carried to the next one.
 */
export const AuthForm = ({ form, onSwitchForm, onClose, canRegister = true }: AuthFormPropsT): JSX.Element => {
    const { isAuthenticated } = useAuth();
    const [email, setEmail] = useState("");
    const [noticeKey, setNoticeKey] = useState<string | null>(null);

    // Nothing to do in this modal once the user is logged in
    useEffect(() => {
        if (isAuthenticated) onClose();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated]);

    const switchTo = (next: AuthFormT, nextEmail = email, nextNotice: string | null = null) => {
        setEmail(nextEmail);
        setNoticeKey(nextNotice);
        onSwitchForm(next);
    };

    if (form === "forgot_password") {
        return (
            <ForgotPasswordForm
                defaultEmail={email}
                onBack={(typed) => switchTo("login", typed)}
                onDone={(done) => switchTo("login", done, "password_reset_done")}
            />
        );
    }
    if (form === "register") {
        return <RegisterForm onClose={onClose} onSwitchForm={() => switchTo("login")} />;
    }
    return (
        <LoginForm
            // A new key remounts the form, so it picks up the email and notice it is given
            key={`${email}|${noticeKey ?? ""}`}
            onClose={onClose}
            defaultEmail={email}
            noticeKey={noticeKey}
            onForgotPassword={(typed) => switchTo("forgot_password", typed)}
            onSwitchForm={canRegister ? () => switchTo("register") : undefined}
        />
    );
};
