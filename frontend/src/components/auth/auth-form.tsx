"use client";
import { useEffect } from "react";
import { useAuth } from "@/components/shared/hooks";
import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";

export type AuthFormT = "login" | "register";

export type AuthFormPropsT = {
    /** The form shown. The modal keeps it, so its title follows the form. */
    form: AuthFormT;
    onSwitchForm: (form: AuthFormT) => void;
    onClose: () => void;
};

/** Login and register in one place: each form has a link at its bottom to switch to the other one. */
export const AuthForm = ({ form, onSwitchForm, onClose }: AuthFormPropsT): JSX.Element => {
    const { isAuthenticated } = useAuth();

    // Nothing to do in this modal once the user is logged in
    useEffect(() => {
        if (isAuthenticated) onClose();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated]);

    return form === "login"
        ? <LoginForm onClose={onClose} onSwitchForm={() => onSwitchForm("register")} />
        : <RegisterForm onClose={onClose} onSwitchForm={() => onSwitchForm("login")} />;
};
