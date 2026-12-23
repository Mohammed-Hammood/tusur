"use client";

import { useTranslation } from "react-i18next";
import { Label, Slider, Switch } from "@/components/shared/shadcn-ui";
import { MIN_LENGTH_LIMITS } from "../constants";
import { usePasswordStrengthStore } from "../store/password-strength-store";

/** Minimum length and the breach check, shown inside a collapsible side card. */
export function PasswordStrengthSettingsPanel() {
    const { t, i18n } = useTranslation("password-strength");
    const settings = usePasswordStrengthStore((s) => s.settings);
    const setSettings = usePasswordStrengthStore((s) => s.setSettings);

    return (
        <>
            <div className="flex flex-col gap-3">
                <Label>{t("min_length_label", { count: settings.minLength })}</Label>
                <Slider
                    dir={i18n.dir()}
                    min={MIN_LENGTH_LIMITS.min}
                    max={MIN_LENGTH_LIMITS.max}
                    step={1}
                    value={[settings.minLength]}
                    aria-label={t("min_length_label", { count: settings.minLength })}
                    onValueChange={([minLength]) => setSettings({ minLength })}
                />
            </div>
            <div className="flex items-center gap-3">
                <Switch
                    id="check-breaches"
                    checked={settings.checkBreaches}
                    onCheckedChange={(checkBreaches) => setSettings({ checkBreaches })}
                />
                <Label htmlFor="check-breaches">{t("check_breaches_label")}</Label>
            </div>
        </>
    );
}
