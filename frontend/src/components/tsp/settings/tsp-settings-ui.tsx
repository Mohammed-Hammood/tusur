"use client"
import { useTranslation } from "react-i18next"
import { RiCalculatorLine, RiEraserLine, RiLightbulbFlashLine, RiShuffleLine } from "react-icons/ri"
import {
    Button,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Slider,
    Switch,
} from "@/components/shared/shadcn-ui"
import { TSP_LETTERS, TSP_MAX_CITIES, TSP_MIN_CITIES } from "../constants"
import type { TspT } from "../hooks"
import { CollapsibleSideCard } from "@/components/shared/side-card"

type Props = { tsp: TspT }

/**
 * Side settings of the TSP page (same look and width as the books/movies side filters):
 * number of cities, start city, "same cost both ways", and the matrix tools.
 */
export function TspSettings({ tsp }: Props) {
    const { t } = useTranslation()
    const { size, start, symmetric } = tsp

    const trigger = "w-full border border-solid border-input"

    return (
        <CollapsibleSideCard title={t("settings_label")} label={t("settings_label")}>
        <form
            onSubmit={e => { e.preventDefault(); tsp.calculate() }}
            className="flex flex-col gap-4"
            aria-label={t("settings_label")}
        >
            <div className="text-sm font-medium">{t("cities_total", { count: size })}</div>

            <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                    <Label>{t("cities_label")}</Label>
                    <span className="min-w-8 rounded-sm bg-secondary text-secondary-foreground px-2 py-0.5 text-center text-xs font-medium tabular-nums">{size}</span>
                </div>
                <Slider
                    dir="ltr"
                    min={TSP_MIN_CITIES}
                    max={TSP_MAX_CITIES}
                    step={1}
                    value={[size]}
                    onValueChange={([value]) => tsp.setSize(value)}
                    aria-label={t("cities_label")}
                />
            </div>

            <div className="flex flex-col gap-1.5">
                <Label>{t("start_label")}</Label>
                <Select value={String(start)} onValueChange={value => tsp.setStart(Number(value))}>
                    <SelectTrigger className={trigger}>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {TSP_LETTERS.slice(0, size).map((letter, index) => (
                            <SelectItem key={letter} value={String(index)}>{letter}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                    <Label htmlFor="tsp-symmetric">{t("symmetric_label")}</Label>
                    <p className="text-xs text-muted-foreground">{t("symmetric_hint")}</p>
                </div>
                <Switch id="tsp-symmetric" checked={symmetric} onCheckedChange={tsp.setSymmetric} />
            </div>

            <div className="grid grid-cols-3 gap-2">
                <Button type="button" variant="secondary" size="sm" className="gap-1 px-2" onClick={tsp.loadExample} title={t("example_title")}>
                    <RiLightbulbFlashLine aria-hidden className="shrink-0" />
                    <span className="truncate">{t("example")}</span>
                </Button>
                <Button type="button" variant="secondary" size="sm" className="gap-1 px-2" onClick={tsp.randomize} title={t("random_title")}>
                    <RiShuffleLine aria-hidden className="shrink-0" />
                    <span className="truncate">{t("random")}</span>
                </Button>
                <Button type="button" variant="secondary" size="sm" className="gap-1 px-2" onClick={tsp.clearMatrix} title={t("clear_title")}>
                    <RiEraserLine aria-hidden className="shrink-0" />
                    <span className="truncate">{t("clear_matrix")}</span>
                </Button>
            </div>

            <Button type="submit" className="gap-2">
                <RiCalculatorLine aria-hidden />
                {t("calculate")}
            </Button>
        </form>
        </CollapsibleSideCard>
    )
}
