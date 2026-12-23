"use client"
import type { ComponentType, SVGProps } from "react"
import { useTranslation } from "react-i18next"
import { SiDeepl, SiGoogletranslate } from "react-icons/si"
import { PiBracketsCurlyFill } from "react-icons/pi"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shared/shadcn-ui"
import { TRANSLATORS } from "@/shared/constants/languages-reader"
import type { TranslatorT } from "@/shared/types"
import { useAvailableTranslators } from "./translator-query"

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>

const TRANSLATORS_ICONS: Record<TranslatorT, IconComponent> = {
    google: SiGoogletranslate,
    deepl: SiDeepl,
    mymemory: PiBracketsCurlyFill,
}

type Props = {
    value: TranslatorT
    onChange: (value: TranslatorT) => void
    id?: string
    disabled?: boolean
}

/** Picker of the translation provider (languages reader, quotes...). A keyed provider that is not configured on the server is listed but disabled. */
export function TranslatorSelect({ value, onChange, id, disabled }: Props) {
    const { t } = useTranslation("common")
    const { data: available = [] } = useAvailableTranslators()

    return (
        <Select value={value} onValueChange={(translator) => onChange(translator as TranslatorT)} disabled={disabled}>
            <SelectTrigger id={id} className="w-full border border-solid border-input"><SelectValue /></SelectTrigger>
            <SelectContent>
                {TRANSLATORS.map((item) => {
                    const Icon = TRANSLATORS_ICONS[item]
                    const ready = available.includes(item)
                    return (
                        <SelectItem key={item} value={item} disabled={!ready}>
                            <div className="flex items-center gap-2">
                                <Icon aria-hidden className="size-4 shrink-0" />
                                <span>{t(`translator_${item}`)}</span>
                                {!ready && <span className="text-xs text-muted-foreground"> · {t("translator_needs_key")}</span>}
                            </div>
                        </SelectItem>
                    )
                })}
            </SelectContent>
        </Select>
    )
}
