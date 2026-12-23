"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RiCheckLine, RiExternalLinkLine, RiEyeLine, RiEyeOffLine, RiFileCopyLine, RiQrCodeLine } from "react-icons/ri";
import { Button } from "@/components/shared/shadcn-ui";
import { useCopyStatus } from "../hooks/use-copy-status";
import { copyText, parsePayload } from "../lib";
import { useQrStudioStore } from "../store/qr-studio-store";

/** Only these links get an "Open" button (never javascript:, data: ...). */
const isWebLink = (url: string) => /^https?:\/\//i.test(url);

/** What a scanned code holds, with the actions that suit it. */
export function ScanResult({ text }: { text: string }) {
    const { t } = useTranslation("qr-studio");
    const { copied, run } = useCopyStatus();
    const [showPassword, setShowPassword] = useState(false);
    const openInCreate = useQrStudioStore((s) => s.openInCreate);
    const parsed = parsePayload(text);

    const copyButton = (key: string, value: string, label: string) => (
        <Button type="button" variant="outline" size="sm" className="gap-2" onClick={() => run(key, () => copyText(value))}>
            {copied === key ? <RiCheckLine aria-hidden className="size-4 text-green-600" /> : <RiFileCopyLine aria-hidden className="size-4" />}
            {copied === key ? t("copied") : label}
        </Button>
    );

    const row = (label: string, value: string, dir: "ltr" | "auto" = "auto") => (
        <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd dir={dir} className="break-all text-start font-medium">{value || "—"}</dd>
        </div>
    );

    return (
        <section aria-live="polite" className="flex flex-col gap-4 rounded-lg border border-highlight/40 bg-highlight/5 p-4">
            <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold text-highlight">{t("result_title")}</h2>
                <span className="rounded-full border border-border px-2 py-0.5 text-xs">{t(`kind_${parsed.kind}`)}</span>
            </div>

            <dl className="flex flex-col gap-3 text-sm">
                {parsed.kind === "text" && <dd dir="auto" className="whitespace-pre-wrap break-words text-start">{parsed.text}</dd>}
                {parsed.kind === "url" && row(t("field_url"), parsed.url, "ltr")}
                {parsed.kind === "wifi" && (
                    <>
                        {row(t("field_ssid"), parsed.ssid)}
                        {row(t("field_security"), t(`security_${parsed.security.toLowerCase()}`))}
                        {parsed.security !== "nopass" && (
                            <div className="flex flex-col gap-0.5">
                                <dt className="text-xs text-muted-foreground">{t("field_password")}</dt>
                                <dd dir="ltr" className="flex items-center gap-2 font-medium">
                                    <span className="break-all">{showPassword ? parsed.password : "•".repeat(Math.min(parsed.password.length, 16))}</span>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-7 shrink-0"
                                        aria-label={showPassword ? t("hide_password") : t("show_password")}
                                        title={showPassword ? t("hide_password") : t("show_password")}
                                        onClick={() => setShowPassword((v) => !v)}
                                    >
                                        {showPassword ? <RiEyeOffLine aria-hidden className="size-4" /> : <RiEyeLine aria-hidden className="size-4" />}
                                    </Button>
                                </dd>
                            </div>
                        )}
                        {parsed.hidden && <dd className="text-muted-foreground">{t("field_hidden")}</dd>}
                    </>
                )}
                {parsed.kind === "email" && (
                    <>
                        {row(t("field_email"), parsed.email, "ltr")}
                        {parsed.subject && row(t("field_subject"), parsed.subject)}
                        {parsed.body && row(t("field_body"), parsed.body)}
                    </>
                )}
                {parsed.kind === "phone" && row(t("field_phone"), parsed.phone, "ltr")}
                {parsed.kind === "sms" && (
                    <>
                        {row(t("field_phone"), parsed.phone, "ltr")}
                        {parsed.message && row(t("field_message"), parsed.message)}
                    </>
                )}
            </dl>

            <div className="flex flex-wrap gap-2">
                {parsed.kind === "url" && isWebLink(parsed.url) && (
                    <Button asChild size="sm" className="gap-2">
                        <a href={parsed.url} target="_blank" rel="noopener noreferrer nofollow">
                            <RiExternalLinkLine aria-hidden className="size-4" />{t("open_link")}
                        </a>
                    </Button>
                )}
                {parsed.kind === "wifi" && parsed.password && copyButton("password", parsed.password, t("copy_password"))}
                {parsed.kind === "email" && copyButton("email", parsed.email, t("copy_email"))}
                {(parsed.kind === "phone" || parsed.kind === "sms") && copyButton("phone", parsed.phone, t("copy_phone"))}
                {copyButton("text", text, t("copy_text"))}
                <Button type="button" variant="outline" size="sm" className="gap-2" onClick={() => openInCreate(text)}>
                    <RiQrCodeLine aria-hidden className="size-4" />{t("open_in_create")}
                </Button>
            </div>
            {parsed.kind === "url" && <p className="text-xs text-muted-foreground">{t("link_warning")}</p>}
        </section>
    );
}
