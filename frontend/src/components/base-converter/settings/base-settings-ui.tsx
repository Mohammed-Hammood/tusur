"use client"
import { useTranslation } from "react-i18next"
import { RiRestartLine } from "react-icons/ri"
import {
    Button,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Switch,
} from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { useBaseConverterStore } from "../store"
import { PRECISIONS, type PrecisionT } from "../lib"
import type { BaseConverterT } from "../hooks"

type Props = { converter: BaseConverterT }

/** How the numbers are written: digits after the point, letter case, digit groups. */
export function BaseSettings({ converter: c }: Props) {
    const { t } = useTranslation()
    const set = useBaseConverterStore.getState().set
    return (
        <CollapsibleSideCard title={t("settings_label")} label={t("settings_label")}>
            <div className="flex flex-col gap-1.5">
                <Label htmlFor="base-precision">{t("precision_label")}</Label>
                <Select value={String(c.precision)} onValueChange={value => set({ precision: Number(value) as PrecisionT })}>
                    <SelectTrigger id="base-precision" className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {PRECISIONS.map(value => <SelectItem key={value} value={String(value)}>{t("precision_digits", { n: value })}</SelectItem>)}
                    </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">{t("precision_hint")}</p>
            </div>
            <div className="flex items-center justify-between gap-3">
                <Label htmlFor="base-lowercase">{t("lowercase_label")}</Label>
                <Switch id="base-lowercase" checked={c.lowercase} onCheckedChange={lowercase => set({ lowercase })} />
            </div>
            <div className="flex items-center justify-between gap-3">
                <Label htmlFor="base-group">{t("group_label")}</Label>
                <Switch id="base-group" checked={c.group} onCheckedChange={group => set({ group })} />
            </div>
            <Button type="button" variant="secondary" className="gap-1.5" onClick={() => useBaseConverterStore.getState().reset()}>
                <RiRestartLine aria-hidden />
                {t("reset")}
            </Button>
        </CollapsibleSideCard>
    )
}
