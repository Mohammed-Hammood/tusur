"use client";

import { useTranslation } from "react-i18next";
import { RiArrowUpDownLine, RiRestartLine } from "react-icons/ri";
import {
    Button,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Slider,
} from "@/components/shared/shadcn-ui";
import { QR_STUDIO_EC_LEVELS, QR_STUDIO_MARGIN_LIMITS, QR_STUDIO_SIZE_LIMITS } from "../constants";
import type { QrStudioStyleT } from "../types";
import { useQrStudioStore } from "../store/qr-studio-store";

/** The look of the codes (colors, size, quiet zone, error correction), shown inside a collapsible side card. Saved on the device. */
export function QrSettingsPanel() {
    const { t, i18n } = useTranslation("qr-studio");
    const style = useQrStudioStore((s) => s.style);
    const setStyle = useQrStudioStore((s) => s.setStyle);
    const resetStyle = useQrStudioStore((s) => s.resetStyle);

    const colorInput = (name: "dark" | "light") => (
        <div className="flex flex-1 flex-col gap-1.5">
            <Label htmlFor={`qr-color-${name}`}>{t(`color_${name}`)}</Label>
            <div className="flex items-center gap-2 rounded-md border border-input p-1.5">
                <input
                    id={`qr-color-${name}`}
                    type="color"
                    value={style[name]}
                    onChange={(e) => setStyle({ [name]: e.target.value })}
                    className="size-8 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span dir="ltr" className="font-mono text-sm uppercase">{style[name]}</span>
            </div>
        </div>
    );

    return (
        <>
            <div className="flex items-end gap-2">
                {colorInput("dark")}
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="mb-1 shrink-0"
                    aria-label={t("swap_colors")}
                    title={t("swap_colors")}
                    onClick={() => setStyle({ dark: style.light, light: style.dark })}
                >
                    <RiArrowUpDownLine aria-hidden className="size-4 rotate-90" />
                </Button>
                {colorInput("light")}
            </div>

            <div className="flex flex-col gap-3">
                <Label>{t("size_label", { size: style.size })}</Label>
                <Slider
                    dir={i18n.dir()}
                    min={QR_STUDIO_SIZE_LIMITS.min}
                    max={QR_STUDIO_SIZE_LIMITS.max}
                    step={QR_STUDIO_SIZE_LIMITS.step}
                    value={[style.size]}
                    aria-label={t("size_label", { size: style.size })}
                    onValueChange={([size]) => setStyle({ size })}
                />
            </div>

            <div className="flex flex-col gap-3">
                <Label>{t("margin_label", { count: style.margin })}</Label>
                <Slider
                    dir={i18n.dir()}
                    min={QR_STUDIO_MARGIN_LIMITS.min}
                    max={QR_STUDIO_MARGIN_LIMITS.max}
                    step={1}
                    value={[style.margin]}
                    aria-label={t("margin_label", { count: style.margin })}
                    onValueChange={([margin]) => setStyle({ margin })}
                />
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="qr-ec-level">{t("ec_label")}</Label>
                <Select value={style.ecLevel} onValueChange={(ecLevel) => setStyle({ ecLevel: ecLevel as QrStudioStyleT["ecLevel"] })}>
                    <SelectTrigger id="qr-ec-level" className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {QR_STUDIO_EC_LEVELS.map((level) => (
                            <SelectItem key={level} value={level}>{t(`ec_${level.toLowerCase()}`)}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">{t("ec_hint")}</p>
            </div>

            <Button type="button" variant="outline" size="sm" className="gap-2 self-start" onClick={resetStyle}>
                <RiRestartLine aria-hidden className="size-4" />{t("reset_style")}
            </Button>
        </>
    );
}
