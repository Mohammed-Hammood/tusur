"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RiEyeLine, RiEyeOffLine } from "react-icons/ri";
import {
    Button,
    Input,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Switch,
    Textarea,
} from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib";
import { QR_KINDS, QR_TEXT_MAX, WIFI_SECURITIES } from "../constants";
import { useQrStudioStore } from "../store/qr-studio-store";
import type { QrFields, WifiSecurity } from "../types";

/** The kind of code (link, text, Wi-Fi...) and its fields. */
export function QrForm() {
    const { t } = useTranslation("qr-studio");
    const kind = useQrStudioStore((s) => s.kind);
    const fields = useQrStudioStore((s) => s.fields);
    const setKind = useQrStudioStore((s) => s.setKind);
    const setFields = useQrStudioStore((s) => s.setFields);
    const [showPassword, setShowPassword] = useState(false);

    const field = (name: keyof QrFields, props: { type?: string; dir?: "ltr"; autoComplete?: string; inputMode?: "email" | "tel" | "url" } = {}) => (
        <div className="flex flex-col gap-1.5">
            <Label htmlFor={`qr-${name}`}>{t(`field_${name}`)}</Label>
            <Input
                id={`qr-${name}`}
                value={fields[name] as string}
                maxLength={QR_TEXT_MAX}
                placeholder={t(`field_${name}_placeholder`)}
                spellCheck={false}
                autoComplete={props.autoComplete ?? "off"}
                {...props}
                onChange={(e) => setFields({ [name]: e.target.value })}
            />
        </div>
    );

    const textarea = (name: "text" | "body" | "message", rows: number) => (
        <div className="flex flex-col gap-1.5">
            <Label htmlFor={`qr-${name}`}>{t(`field_${name}`)}</Label>
            <Textarea
                id={`qr-${name}`}
                rows={rows}
                value={fields[name]}
                maxLength={QR_TEXT_MAX}
                placeholder={t(`field_${name}_placeholder`)}
                onChange={(e) => setFields({ [name]: e.target.value })}
            />
            <span className="text-end text-xs text-muted-foreground">{fields[name].length} / {QR_TEXT_MAX}</span>
        </div>
    );

    return (
        <div className="flex flex-col gap-4">
            <div role="radiogroup" aria-label={t("kind_label")} className="flex flex-wrap gap-2">
                {QR_KINDS.map((k) => (
                    <Button
                        key={k}
                        type="button"
                        role="radio"
                        aria-checked={kind === k}
                        variant="outline"
                        size="sm"
                        className={cn(kind === k && "border-highlight bg-highlight/10 text-highlight")}
                        onClick={() => setKind(k)}
                    >
                        {t(`kind_${k}`)}
                    </Button>
                ))}
            </div>

            {kind === "text" && textarea("text", 5)}
            {kind === "url" && field("url", { type: "url", dir: "ltr", inputMode: "url" })}
            {kind === "wifi" && (
                <>
                    {field("ssid")}
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="qr-security">{t("field_security")}</Label>
                        <Select value={fields.security} onValueChange={(security) => setFields({ security: security as WifiSecurity })}>
                            <SelectTrigger id="qr-security" className="w-full border border-solid border-input">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {WIFI_SECURITIES.map((s) => (
                                    <SelectItem key={s} value={s}>{t(`security_${s.toLowerCase()}`)}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    {fields.security !== "nopass" && (
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="qr-password">{t("field_password")}</Label>
                            <div className="flex gap-2">
                                <Input
                                    id="qr-password"
                                    dir="ltr"
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="off"
                                    spellCheck={false}
                                    value={fields.password}
                                    maxLength={QR_TEXT_MAX}
                                    placeholder={t("field_password_placeholder")}
                                    onChange={(e) => setFields({ password: e.target.value })}
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    className="shrink-0"
                                    aria-label={showPassword ? t("hide_password") : t("show_password")}
                                    title={showPassword ? t("hide_password") : t("show_password")}
                                    onClick={() => setShowPassword((v) => !v)}
                                >
                                    {showPassword ? <RiEyeOffLine aria-hidden className="size-4" /> : <RiEyeLine aria-hidden className="size-4" />}
                                </Button>
                            </div>
                        </div>
                    )}
                    <div className="flex items-center gap-3">
                        <Switch id="qr-hidden" checked={fields.hidden} onCheckedChange={(hidden) => setFields({ hidden })} />
                        <Label htmlFor="qr-hidden">{t("field_hidden")}</Label>
                    </div>
                </>
            )}
            {kind === "email" && (
                <>
                    {field("email", { type: "email", dir: "ltr", inputMode: "email" })}
                    {field("subject")}
                    {textarea("body", 4)}
                </>
            )}
            {kind === "phone" && field("phone", { type: "tel", dir: "ltr", inputMode: "tel" })}
            {kind === "sms" && (
                <>
                    {field("phone", { type: "tel", dir: "ltr", inputMode: "tel" })}
                    {textarea("message", 4)}
                </>
            )}
        </div>
    );
}
