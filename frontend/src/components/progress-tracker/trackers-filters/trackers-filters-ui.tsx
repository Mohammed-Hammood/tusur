"use client"
import { useRef, type Dispatch, type SetStateAction } from "react"
import { useSearchText } from "@/components/shared/hooks/useSearchText"
import { useTranslation } from "react-i18next"
import { RiAddLine, RiCloseLine, RiDownloadLine, RiLineChartLine, RiSearchLine, RiUploadLine } from "react-icons/ri"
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
import { TrackersProgressBar } from "../trackers-progress"
import { TrackerTypeLabel } from "../tracker-type"
import { StatusLabel } from "../status-badge"
import { DefaultTrackersFilters, TRACKER_TYPES } from "../constants"
import { trackerStatusKey, trackerTypeKey } from "../lib"
import { TrackersFiltersTypes, TrackerTypeFilterT, StatusFilterTypes } from "@/shared/types";

type Props = {
    filters: TrackersFiltersTypes
    setFilters: Dispatch<SetStateAction<TrackersFiltersTypes>>
    resetFilters: () => void
    trackersCount: number
    completedTrackersCount: number
    trackersIncludedInProgressCount: number
    onAdd: () => void
    onAnalytics: () => void
    /** Saves all the trackers and their tasks as a JSON file. */
    onExport: () => void
    /** The text of the JSON file the user picked (its trackers are added). */
    onImport: (text: string) => void
    /** Locks every control while the data is loading (the search box becomes read-only so it keeps the focus). */
    disabled?: boolean
}

const STATUSES: StatusFilterTypes[] = ["All", "Active", "Pending", "Completed", "Closed"]
const TYPES: TrackerTypeFilterT[] = ["all", ...TRACKER_TYPES]
const LIMITS = [5, 10, 15, 30]

/**
 * Side filters of the trackers page (replaces the old control panel and the filters popup).
 * - the search applies only with the Search button (or Enter), never while typing;
 * - every change goes back to page 1;
 * - active filters are shown as removable chips, "Reset" is enabled only when needed;
 * - the count is the first line of the filters card; the progress is in a plain card above; "Add new tracker", "Analytics" and the
 *   export / import are in the collapsible "Control panel" card.
 */
/** The label of each sort (progress-tracker.json). */
const ORDER_LABELS: Record<TrackersFiltersTypes["order"], string> = {
    "-id": "newest_first",
    id: "oldest_first",
    "-update": "last_updated",
}

export function TrackersFilters({ trackersCount, completedTrackersCount, trackersIncludedInProgressCount, filters, setFilters, resetFilters, onAdd, onAnalytics, onExport, onImport, disabled = false }: Props) {
    const fileInput = useRef<HTMLInputElement>(null)
    const readFile = (file: File | undefined) => {
        if (!file) return
        void file.text().then(onImport)
        if (fileInput.current) fileInput.current.value = "" // the same file can be picked again
    }
    const { t } = useTranslation()
    // the typed text is applied only by the Search button (or Enter); the box follows filters.query when it changes from outside (reset, chip)
    const [text, setText] = useSearchText(filters.query)

    const update = (patch: Partial<TrackersFiltersTypes>) =>
        setFilters(s => ({ ...s, ...patch, page: 1 }))

    const D = DefaultTrackersFilters
    const chips: { key: string; label: string; clear: () => void }[] = []
    if (filters.query) chips.push({ key: "query", label: `“${filters.query}”`, clear: () => { setText(""); update({ query: "" }) } })
    if (filters.status !== D.status) chips.push({ key: "status", label: t(trackerStatusKey(filters.status)), clear: () => update({ status: D.status }) })
    if (filters.type !== D.type) chips.push({ key: "type", label: t(trackerTypeKey(filters.type)), clear: () => update({ type: D.type }) })
    if (filters.order !== D.order) chips.push({ key: "order", label: t(ORDER_LABELS[filters.order]), clear: () => update({ order: D.order }) })
    if (filters.limit !== D.limit) chips.push({ key: "limit", label: `${filters.limit} / ${t("page")}`, clear: () => update({ limit: D.limit }) })

    const reset = () => {
        setText("")
        resetFilters()
    }

    return (<>
        <SideCard>
            <TrackersProgressBar
                completed_trackers_count={completedTrackersCount}
                trackers_included_in_progress_count={trackersIncludedInProgressCount}
            />
        </SideCard>

        <ControlPanelCard>
            <div className="flex flex-col gap-2">
                <Button type="button" className="gap-2" onClick={onAdd} disabled={disabled}>
                    <RiAddLine aria-hidden /> {t("add_new_tracker")}
                </Button>
                <Button type="button" variant="outline" className="gap-2" onClick={onAnalytics} disabled={disabled}>
                    <RiLineChartLine aria-hidden /> {t("analytics")}
                </Button>
                <div className="grid grid-cols-2 gap-2">
                    <Button type="button" variant="outline" className="gap-2" onClick={onExport} disabled={disabled}>
                        <RiDownloadLine aria-hidden /> {t("trackers_export")}
                    </Button>
                    <Button type="button" variant="outline" className="gap-2" onClick={() => fileInput.current?.click()} disabled={disabled}>
                        <RiUploadLine aria-hidden /> {t("trackers_import")}
                    </Button>
                    <input
                        ref={fileInput}
                        type="file"
                        accept="application/json,.json"
                        className="hidden"
                        aria-hidden
                        tabIndex={-1}
                        onChange={e => readFile(e.target.files?.[0])}
                    />
                </div>
            </div>
        </ControlPanelCard>

        <CollapsibleSideCard title={t("filters")} label={t("filters")}>
        <form
            onSubmit={e => { e.preventDefault(); if (disabled) return; update({ query: text.trim() }) }}
            className="flex flex-col gap-4"
            role="search"
        >
            <div className="text-sm font-medium">{t("trackers")}: {trackersCount}</div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="trackers-search">{t("search")}</Label>
                <div className="relative">
                    <RiSearchLine className="absolute inset-s-2.5 top-1/2 -translate-y-1/2 opacity-50" aria-hidden />
                    <Input
                        id="trackers-search"
                        type="search"
                        value={text}
                        onChange={e => setText(e.target.value)}
                        placeholder={t("search_trackers_by_title_and_description")}
                        className="ps-8 pe-8 aria-disabled:cursor-wait aria-disabled:opacity-60"
                        autoComplete="off"
                        readOnly={disabled}
                        aria-disabled={disabled}
                    />
                    {text && (
                        <button
                            type="button"
                            disabled={disabled}
                            aria-label={t("clear")}
                            title={t("clear")}
                            onClick={() => { setText(""); update({ query: "" }) }}
                            className="absolute inset-e-2 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 disabled:pointer-events-none disabled:opacity-30"
                        >
                            <RiCloseLine />
                        </button>
                    )}
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label>{t("status")}</Label>
                <Select disabled={disabled} value={filters.status} onValueChange={status => update({ status: status as StatusFilterTypes })}>
                    <SelectTrigger className="w-full border border-solid border-input">
                        <SelectValue placeholder={t("status")} />
                    </SelectTrigger>
                    <SelectContent>
                        {STATUSES.map(s => <SelectItem key={s} value={s}><StatusLabel status={s} /></SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="trackers-type">{t("tracker_type")}</Label>
                <Select disabled={disabled} value={filters.type} onValueChange={type => update({ type: type as TrackerTypeFilterT })}>
                    <SelectTrigger id="trackers-type" className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {TYPES.map(type => <SelectItem key={type} value={type}><TrackerTypeLabel type={type} /></SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1.5">
                    <Label>{t("order")}</Label>
                    <Select disabled={disabled} value={filters.order} onValueChange={order => update({ order: order as TrackersFiltersTypes["order"] })}>
                        <SelectTrigger className="w-full border border-solid border-input">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="-id">{t("newest_first")}</SelectItem>
                            <SelectItem value="id">{t("oldest_first")}</SelectItem>
                            <SelectItem value="-update">{t("last_updated")}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label>{t("show_on_page")}</Label>
                    <Select disabled={disabled} value={String(filters.limit)} onValueChange={limit => update({ limit: Number(limit) })}>
                        <SelectTrigger className="w-full border border-solid border-input">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {LIMITS.map(n => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {chips.length > 0 && (
                <ul className="flex flex-wrap gap-1.5" aria-label={t("active_filters")}>
                    {chips.map(chip => (
                        <li key={chip.key}>
                            <button
                                type="button"
                                disabled={disabled}
                                onClick={chip.clear}
                                title={t("clear")}
                                className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground hover:bg-secondary/80 disabled:pointer-events-none disabled:opacity-50"
                            >
                                <span>{chip.label}</span>
                                <RiCloseLine aria-hidden />
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            <div className="flex gap-2">
                <Button type="submit" className="flex-1" disabled={disabled}>{t("search")}</Button>
                <Button type="button" variant="secondary" onClick={reset} disabled={disabled || (chips.length === 0 && !text)}>
                    {t("reset")}
                </Button>
            </div>
        </form>
        </CollapsibleSideCard>
    </>)
}
