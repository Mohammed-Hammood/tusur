"use client"
import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shared/shadcn-ui"

export type SelectOption = {
    value: string
    label: string
    /** Shown before the label, e.g. a country flag. */
    icon?: ReactNode
    disabled?: boolean
}

type Props = {
    id: string
    label: string
    value: string
    options: readonly SelectOption[]
    onChange: (value: string) => void
}

/** A labelled select with one value at a time (filters, sort orders, formats...), shared by the mini-apps. */
export function OptionSelect({ id, label, value, options, onChange }: Props) {
    const { i18n } = useTranslation()

    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className="text-sm font-medium">{label}</label>
            <Select dir={i18n.dir()} value={value} onValueChange={onChange}>
                <SelectTrigger id={id} className="w-full border border-solid border-input">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {options.map((option) => (
                        <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
                            <span className="flex items-center gap-2">
                                {option.icon}
                                {option.label}
                            </span>
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    )
}
