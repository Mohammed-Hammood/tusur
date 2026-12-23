"use client"
import { useTranslation } from "react-i18next"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { Label } from "@/components/shared/shadcn-ui"
import { TranslatorSelect } from "@/components/shared/translator"
import { useQuotesSettingsStore } from "../store"

/** Settings card of the quotes page: the provider that translates a quote when a language is picked on its card. Saved on this device. */
export function QuotesSettings() {
    const { t } = useTranslation()
    const settings = useQuotesSettingsStore((state) => state.settings)
    const updateSettings = useQuotesSettingsStore((state) => state.updateSettings)

    return (
        <CollapsibleSideCard title={t("settings")} label={t("settings")}>
            <div className="flex flex-col gap-1.5">
                <Label htmlFor="quotes-translator">{t("translator")}</Label>
                <TranslatorSelect id="quotes-translator" value={settings.translator} onChange={(translator) => updateSettings({ translator })} />
                <p className="text-xs text-muted-foreground">{t(`translator_${settings.translator}_hint`, { ns: "common" })}</p>
            </div>
        </CollapsibleSideCard>
    )
}
