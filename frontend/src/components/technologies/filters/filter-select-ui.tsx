"use client"
import { useTranslation } from "react-i18next"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shared/shadcn-ui"
import { cn } from "@/shared/lib"
import type { OptionIcon } from "../lib/filter-icons"

/** The value of the "All" item: a Select item cannot have an empty value. */
const ALL = "all"

type Props<T extends string> = {
    id: string
    label: string
    /** The chosen value, or undefined for all. */
    value: T | undefined
    /** An option can have an icon, shown before its label. */
    options: readonly { value: T; label: string; icon?: OptionIcon }[]
    /** The size and color of the option icons (flags are wider than icons). */
    iconClassName?: string
    onChange: (value: T | null) => void
}

/** A filter with one value at a time (category, created, source, origin), "All" first. */
export function FilterSelect<T extends string>({ id, label, value, options, onChange, iconClassName = "size-4 text-highlight" }: Props<T>) {
    const { t, i18n } = useTranslation("technologies")

    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className="text-sm font-medium">{label}</label>
            <Select dir={i18n.dir()} value={value ?? ALL} onValueChange={(next) => onChange(next === ALL ? null : (next as T))}>
                <SelectTrigger id={id} className="w-full border border-solid border-input">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value={ALL} title={t("badge_title", { label, value: t("category_all") })}>{t("category_all")}</SelectItem>
                    {options.map(({ value: item, label: text, icon: Icon }) => (
                        <SelectItem key={item} value={item} title={t("badge_title", { label, value: text })}>
                            <span className="flex items-center gap-2">
                                {Icon && <Icon aria-hidden className={cn("shrink-0", iconClassName)} />}
                                {text}
                            </span>
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    )
}
