"use client";
import { useState, type ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff } from "lucide-react";
import type { Control, FieldValues, Path } from "react-hook-form";
import {
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    Input,
    useFormField,
} from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib";
import { AUTH_NAMESPACE } from "./auth-errors";

/** Shows the field error. The error message is a translation key (or an untranslated server message). */
export const AuthFieldMessage = ({ ns = AUTH_NAMESPACE }: { ns?: string }) => {
    const { error, formMessageId } = useFormField();
    const { t } = useTranslation(ns);

    if (!error?.message) return null;

    const message = String(error.message);

    return (
        <p
            id={formMessageId}
            role="alert"
            className="text-sm font-medium text-destructive"
        >
            {t(message, { defaultValue: message })}
        </p>
    );
};

type Props<T extends FieldValues> = {
    control: Control<T>;
    name: Path<T>;
    /** Translation key of the label (e.g. "first_name") */
    label: string;
    /** Translation key of the placeholder. The label is used when omitted */
    placeholder?: string;
    /** Translation key of a short help text shown under the input */
    hint?: string;
    type?: "text" | "email" | "password" | "date";
    disabled?: boolean;
    autoComplete?: string;
    autoFocus?: boolean;
    inputMode?: ComponentProps<"input">["inputMode"];
    maxLength?: number;
    className?: string;
    /** Translation namespace of the label, placeholder, hint and error. Default: "auth". */
    ns?: string;
};

export function AuthField<T extends FieldValues>({
    control,
    name,
    label,
    placeholder,
    hint,
    type = "text",
    disabled,
    autoComplete,
    autoFocus,
    inputMode,
    maxLength,
    className,
    ns = AUTH_NAMESPACE,
}: Props<T>) {
    const { t } = useTranslation(ns);
    const [isVisible, setIsVisible] = useState(false);
    const isPassword = type === "password";

    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => (
                <FormItem className={cn("space-y-1.5", className)}>
                    <FormLabel>{t(label)}</FormLabel>
                    <div className="relative">
                        <FormControl>
                            <Input
                                {...field}
                                type={isPassword && isVisible ? "text" : type}
                                placeholder={t(placeholder ?? label)}
                                disabled={disabled}
                                autoComplete={autoComplete}
                                autoFocus={autoFocus}
                                inputMode={inputMode}
                                maxLength={maxLength}
                                // The browser would otherwise capitalise or "correct" emails and passwords
                                autoCapitalize="none"
                                autoCorrect="off"
                                spellCheck={false}
                                className={cn(isPassword && "pe-10")}
                            />
                        </FormControl>
                        {isPassword && (
                            <button
                                type="button"
                                disabled={disabled}
                                onClick={() => setIsVisible((value) => !value)}
                                aria-pressed={isVisible}
                                aria-label={t(isVisible ? "hide_password" : "show_password")}
                                title={t(isVisible ? "hide_password" : "show_password")}
                                className="absolute inset-y-0 inset-e-0 flex w-10 items-center justify-center rounded-e-md text-muted-foreground outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
                            >
                                {isVisible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                            </button>
                        )}
                    </div>
                    {hint && (
                        <p className="text-xs text-muted-foreground">{t(hint)}</p>
                    )}
                    <AuthFieldMessage ns={ns} />
                </FormItem>
            )}
        />
    );
}
