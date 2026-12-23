"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { RiCheckLine, RiCloseLine, RiEyeLine, RiEyeOffLine, RiFileCopyLine } from "react-icons/ri";
import { Button, Input, Label } from "@/components/shared/shadcn-ui";
import { cn, formatDurationLong } from "@/shared/lib";
import { usePasswordAnalysis } from "../hooks/use-password-analysis";
import { useBreachCheck } from "../queries/use-breach-check";
import { usePasswordStrengthStore } from "../store/password-strength-store";
import { StrengthMeter } from "./strength-meter-ui";

/** The password field, its strength, the checklist and the breach check (the main panel of the page). */
export function PasswordChecker() {
    const { t, i18n } = useTranslation("password-strength");
    const [password, setPassword] = useState("");
    const [visible, setVisible] = useState(false);
    const [copied, setCopied] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const copyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
    // the last password added to "Recent checks": leaving the field again without a change adds nothing
    const lastAdded = useRef("");
    const { minLength, checkBreaches } = usePasswordStrengthStore((s) => s.settings);
    const addHistory = usePasswordStrengthStore((s) => s.addHistory);
    const analysis = usePasswordAnalysis(password, minLength);
    const breach = useBreachCheck(password, checkBreaches);
    const crackTime = formatDurationLong(analysis.crackMs, i18n.language) || t("time_instantly");
    const hasValue = password.length > 0;

    useEffect(() => () => clearTimeout(copyTimer.current), []);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(password);
        } catch {
            return; // clipboard unavailable (e.g. insecure context)
        }
        setCopied(true);
        clearTimeout(copyTimer.current);
        copyTimer.current = setTimeout(() => setCopied(false), 2000);
    };

    const handleClear = () => {
        setPassword("");
        setCopied(false);
        inputRef.current?.focus();
    };

    const handleBlur = () => {
        if (!hasValue || password === lastAdded.current) return;
        lastAdded.current = password;
        addHistory({ score: analysis.score, length: analysis.length });
    };

    return (
        <div className="flex flex-col gap-5 rounded-lg border border-border bg-card p-4 text-card-foreground">
            <div className="flex flex-col gap-2">
                <Label htmlFor="password-input">{t("password_label")}</Label>
                <div className="flex gap-2">
                    <Input
                        ref={inputRef}
                        id="password-input"
                        dir="ltr"
                        autoComplete="off"
                        spellCheck={false}
                        type={visible ? "text" : "password"}
                        value={password}
                        placeholder={t("password_placeholder")}
                        onChange={(e) => setPassword(e.target.value)}
                        onBlur={handleBlur}
                    />
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="shrink-0"
                        aria-label={visible ? t("hide_password") : t("show_password")}
                        title={visible ? t("hide_password") : t("show_password")}
                        onClick={() => setVisible((v) => !v)}
                    >
                        {visible ? <RiEyeOffLine aria-hidden className="size-4" /> : <RiEyeLine aria-hidden className="size-4" />}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="shrink-0"
                        disabled={!hasValue}
                        aria-label={copied ? t("copied") : t("copy_password")}
                        title={copied ? t("copied") : t("copy_password")}
                        onClick={handleCopy}
                    >
                        {copied ? <RiCheckLine aria-hidden className="size-4 text-green-600" /> : <RiFileCopyLine aria-hidden className="size-4" />}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="shrink-0"
                        disabled={!hasValue}
                        aria-label={t("clear_password")}
                        title={t("clear_password")}
                        onClick={handleClear}
                    >
                        <RiCloseLine aria-hidden className="size-4" />
                    </Button>
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <div className="flex justify-between text-sm font-medium">
                    <span>{t("strength_label")}</span>
                    <span className={cn(hasValue && "text-highlight")}>{hasValue ? t(`level_${analysis.score}`) : "—"}</span>
                </div>
                <StrengthMeter score={analysis.score} active={hasValue} label={t("strength_label")} />
            </div>

            {hasValue && (
                <dl className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                        <dt className="text-muted-foreground">{t("entropy_label")}</dt>
                        <dd className="font-semibold">{t("entropy_bits", { count: analysis.entropy })}</dd>
                    </div>
                    <div>
                        <dt className="text-muted-foreground">{t("crack_time_label")}</dt>
                        <dd className="font-semibold">{crackTime}</dd>
                    </div>
                </dl>
            )}

            <ul className="flex flex-col gap-1.5 text-sm">
                {analysis.checks.map((check) => (
                    <li key={check.id} className={cn("flex items-center gap-2", !check.passed && "opacity-60")}>
                        {check.passed
                            ? <RiCheckLine aria-hidden className="size-4 shrink-0 text-green-600" />
                            : <RiCloseLine aria-hidden className="size-4 shrink-0" />}
                        {t(`check_${check.id}`, { count: minLength })}
                    </li>
                ))}
            </ul>

            {breach.status !== "idle" && (
                <p role="status" className={cn("text-sm", breach.status === "found" ? "font-semibold text-destructive" : "text-muted-foreground")}>
                    {breach.status === "loading" && t("breach_checking")}
                    {breach.status === "found" && t("breach_found", { count: breach.count })}
                    {breach.status === "clean" && t("breach_not_found")}
                    {breach.status === "error" && t("breach_error")}
                </p>
            )}
        </div>
    );
}
