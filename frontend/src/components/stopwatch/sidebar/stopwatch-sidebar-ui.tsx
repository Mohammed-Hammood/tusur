"use client"
import { AppHeading } from "@/components/shared/app-heading"
import { useRef, type Dispatch, type SetStateAction } from "react"
import { useTranslation } from "react-i18next"
import { RiAddLine, RiCloseLine, RiCloudLine, RiDownloadLine, RiSearchLine, RiSmartphoneLine, RiUploadLine } from "react-icons/ri"
import { type StopwatchModeT, type TimerT } from "../hooks"
import { downloadTimers } from "../lib/import-export"
import { DEFAULT_TIMERS_FILTERS, TIMERS_LIMITS, TIMERS_ORDERS, type TimersFiltersT, type TimersOrderT } from "../lib"
import {
    Button,
    Input,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard, ControlPanelCard, SideCard } from "@/components/shared/side-card"

type Props = {
    timers: TimerT[]
    /** How many timers match the search (all pages). */
    matchingCount: number
    /** hh:mm:ss of all timers that are counted in the total. */
    totalTime: string
    filters: TimersFiltersT
    setFilters: Dispatch<SetStateAction<TimersFiltersT>>
    onAdd: () => void
    /** Where the timers are saved. */
    mode: StopwatchModeT
    /** The text of the JSON file the visitor picked. */
    onImport: (text: string) => void
}

/**
 * Sidebar of the stopwatch page, built like the one of the progress tracker page:
 * - a plain card (always visible, also on mobile): the total time and where the timers are saved;
 * - a collapsible "Control panel" card: "Add new timer" and the JSON export / import;
 * - a collapsible "Filters" card: the number of timers, search by name, order, timers per page, removable chips and "Reset".
 * The timers live on the device, so the search applies while typing (no Search button).
 */
export function StopwatchSidebar({ timers, matchingCount, totalTime, filters, setFilters, onAdd, mode, onImport }: Props) {
    const { t } = useTranslation()
    const fileInput = useRef<HTMLInputElement>(null)

    const readFile = (file: File | undefined) => {
        if (!file) return
        void file.text().then(onImport)
        if (fileInput.current) fileInput.current.value = "" // the same file can be picked again
    }

    // every change goes back to page 1
    const update = (patch: Partial<TimersFiltersT>) => setFilters((s) => ({ ...s, ...patch, page: 1 }))

    const D = DEFAULT_TIMERS_FILTERS
    const orderLabel = (order: TimersOrderT) => t(TIMERS_ORDERS.find((o) => o.value === order)!.label)
    const chips: { key: string; label: string; clear: () => void }[] = []
    if (filters.query.trim()) chips.push({ key: "query", label: `“${filters.query.trim()}”`, clear: () => update({ query: "" }) })
    if (filters.order !== D.order) chips.push({ key: "order", label: orderLabel(filters.order), clear: () => update({ order: D.order }) })
    if (filters.limit !== D.limit) chips.push({ key: "limit", label: `${filters.limit} / ${t("page")}`, clear: () => update({ limit: D.limit }) })

    const searching = !!filters.query.trim()

    return (
        <>
        <SideCard className="gap-1">
            <AppHeading icon="stopwatch">{t("page_title")}</AppHeading>
            <p className="text-sm text-muted-foreground">{t("page_description")}</p>
        </SideCard>

        <SideCard>
            <div className="flex flex-col gap-1 rounded-md bg-muted p-3">
                <span className="text-xs text-muted-foreground">{t("total_time")}</span>
                <span dir="ltr" className="text-start font-mono text-2xl font-semibold tabular-nums">{totalTime}</span>
            </div>

            <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                {mode === "account"
                    ? <RiCloudLine className="mt-px size-3.5 shrink-0" aria-hidden />
                    : <RiSmartphoneLine className="mt-px size-3.5 shrink-0" aria-hidden />}
                <span>{t(mode === "account" ? "saved_on_account" : "saved_on_device")}</span>
            </p>
        </SideCard>

        <ControlPanelCard>
            <div className="flex flex-col gap-2">
                <Button type="button" className="gap-2" onClick={onAdd}>
                    <RiAddLine aria-hidden /> {t("add_new_timer")}
                </Button>
                <div className="grid grid-cols-2 gap-2">
                    <Button type="button" variant="outline" className="gap-2" onClick={() => downloadTimers(timers)}>
                        <RiDownloadLine aria-hidden /> {t("download")} JSON
                    </Button>
                    <Button type="button" variant="outline" className="gap-2" onClick={() => fileInput.current?.click()}>
                        <RiUploadLine aria-hidden /> {t("import_json")}
                    </Button>
                    <input
                        ref={fileInput}
                        type="file"
                        accept="application/json,.json"
                        className="hidden"
                        aria-hidden
                        tabIndex={-1}
                        onChange={(e) => readFile(e.target.files?.[0])}
                    />
                </div>
            </div>
        </ControlPanelCard>

        <CollapsibleSideCard title={t("filters")} label={t("filters")}>
            <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-4" role="search">
                <div className="text-sm font-medium">
                    {t("timers")}: {searching ? t("timers_shown", { shown: matchingCount, total: timers.length }) : timers.length}
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="timers-search">{t("search")}</Label>
                    <div className="relative">
                        <RiSearchLine className="absolute inset-s-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                        <Input
                            id="timers-search"
                            type="search"
                            value={filters.query}
                            onChange={(e) => update({ query: e.target.value })}
                            placeholder={t("search_timers")}
                            className="ps-8 pe-8"
                            autoComplete="off"
                        />
                        {filters.query && (
                            <button
                                type="button"
                                aria-label={t("clear")}
                                title={t("clear")}
                                onClick={() => update({ query: "" })}
                                className="absolute inset-e-2 top-1/2 -translate-y-1/2 bg-transparent opacity-60 hover:opacity-100"
                            >
                                <RiCloseLine />
                            </button>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col gap-1.5">
                        <Label>{t("order")}</Label>
                        <Select value={filters.order} onValueChange={(order) => update({ order: order as TimersOrderT })}>
                            <SelectTrigger className="w-full border border-solid border-input">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {TIMERS_ORDERS.map((o) => <SelectItem key={o.value} value={o.value}>{t(o.label)}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label>{t("show_on_page")}</Label>
                        <Select value={String(filters.limit)} onValueChange={(limit) => update({ limit: Number(limit) })}>
                            <SelectTrigger className="w-full border border-solid border-input">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {TIMERS_LIMITS.map((n) => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {chips.length > 0 && (
                    <ul className="flex flex-wrap gap-1.5" aria-label={t("active_filters")}>
                        {chips.map((chip) => (
                            <li key={chip.key}>
                                <button
                                    type="button"
                                    onClick={chip.clear}
                                    title={t("clear")}
                                    className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground hover:bg-secondary/80"
                                >
                                    <span>{chip.label}</span>
                                    <RiCloseLine aria-hidden />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}

                <Button type="button" variant="secondary" onClick={() => setFilters(D)} disabled={chips.length === 0}>
                    {t("reset")}
                </Button>
            </form>
        </CollapsibleSideCard>
        </>
    )
}
