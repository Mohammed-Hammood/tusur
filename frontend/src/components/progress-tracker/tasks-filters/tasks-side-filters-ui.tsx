"use client"
import { useRef, type Dispatch, type SetStateAction } from "react"
import { useTranslation } from "react-i18next"
import { RiAddLine, RiCloseLine, RiDeleteBinLine, RiDownloadLine, RiEditLine, RiFilter3Line, RiLineChartLine, RiShareLine, RiUploadLine } from "react-icons/ri"
import {
    Button,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/shared/shadcn-ui"
import { StatusLabel } from "../status-badge"
import { DefaultTasksFilters } from "../constants"
import { trackerStatusKey } from "../lib"
import { StatusFilterTypes, TasksFiltersT } from "@/shared/types";
import { CollapsibleSideCard, ControlPanelCard } from "@/components/shared/side-card"

type Props = {
    filters: TasksFiltersT
    setFilters: Dispatch<SetStateAction<TasksFiltersT>>
    resetFilters: () => void
    tasksCount?: number
    disabled?: boolean
    /** Actions of the tracker page (the old control panel). Pass only the ones the viewer may use. */
    onAddTask?: () => void
    onEditTracker?: () => void
    onDeleteTracker?: () => void
    onAnalytics?: () => void
    /** Opens the share links of the tracker (owner only). */
    onShare?: () => void
    /** Saves the tasks of the tracker as a JSON file. */
    onExport?: () => void
    /** The text of the JSON file the user picked (its tasks are added to the tracker). */
    onImport?: (text: string) => void
}

const STATUSES: StatusFilterTypes[] = ["All", "Active", "Pending", "Completed", "Closed"]
const LIMITS = [5, 10, 20]
const ORDER_LABELS: Record<TasksFiltersT["order"], string> = {
    "-id": "newest_first",
    "id": "oldest_first",
    "-update": "last_updated",
}

/**
 * Side column of a tracker page: the control panel (the tracker / task actions whose
 * handlers are passed) and the filters card (archive switch, status, order, page size).
 * Every filter change goes back to page 1.
 */
export const TasksFilters = ({
    filters,
    setFilters,
    resetFilters,
    tasksCount,
    disabled = false,
    onAddTask,
    onEditTracker,
    onDeleteTracker,
    onAnalytics,
    onShare,
    onExport,
    onImport,
}: Props) => {
    const { t } = useTranslation()
    const fileInput = useRef<HTMLInputElement>(null)
    const D = DefaultTasksFilters

    const update = (patch: Partial<TasksFiltersT>) =>
        setFilters(s => ({ ...s, ...patch, page: 1 }))

    const chips: { key: string; label: string; clear: () => void }[] = []
    if (filters.archived !== D.archived) chips.push({ key: "archived", label: t("archived_tasks"), clear: () => update({ archived: D.archived }) })
    if (filters.status !== D.status) chips.push({ key: "status", label: t(trackerStatusKey(filters.status)), clear: () => update({ status: D.status }) })
    if (filters.order !== D.order) chips.push({ key: "order", label: t(ORDER_LABELS[filters.order]), clear: () => update({ order: D.order }) })
    if (filters.limit !== D.limit) chips.push({ key: "limit", label: `${filters.limit} / ${t("page")}`, clear: () => update({ limit: D.limit }) })

    const hasIconActions = !!(onEditTracker || onShare || onAnalytics)
    const hasActions = !!(onAddTask || hasIconActions || onExport || onImport || onDeleteTracker)

    const filtersTitle = <span className="flex items-center gap-2"><RiFilter3Line aria-hidden /> {t("filters")}</span>

    return (<>
        {/* control panel of the tracker and its tasks */}
        {hasActions && (
        <ControlPanelCard>
            {onAddTask && (
                <Button type="button" className="w-full gap-2" onClick={onAddTask} disabled={disabled}>
                    <RiAddLine aria-hidden className="size-5" /> {t("add_new_task")}
                </Button>
            )}
            {hasIconActions && (
                // icon buttons that share the width; the label is the tooltip and the accessible name
                <div className="flex gap-2">
                    {onEditTracker && (
                        <Button type="button" variant="outline" className="min-w-0 flex-1" onClick={onEditTracker} disabled={disabled} title={t("edit_tracker")} aria-label={t("edit_tracker")}>
                            <RiEditLine aria-hidden className="size-5" />
                        </Button>
                    )}
                    {onShare && (
                        <Button type="button" variant="outline" className="min-w-0 flex-1" onClick={onShare} disabled={disabled} title={t("share_tracker")} aria-label={t("share_tracker")}>
                            <RiShareLine aria-hidden className="size-5" />
                        </Button>
                    )}
                    {onAnalytics && (
                        <Button type="button" variant="outline" className="min-w-0 flex-1" onClick={onAnalytics} disabled={disabled} title={t("analytics")} aria-label={t("analytics")}>
                            <RiLineChartLine aria-hidden className="size-5" />
                        </Button>
                    )}
                </div>
            )}
            {(onExport || onImport) && (
                <div className="grid grid-cols-2 gap-2">
                    {onExport && (
                        <Button type="button" variant="outline" className="gap-2" onClick={onExport} disabled={disabled}>
                            <RiDownloadLine aria-hidden /> {t("trackers_export")}
                        </Button>
                    )}
                    {onImport && (
                        <>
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
                                onChange={e => {
                                    const file = e.target.files?.[0]
                                    if (file) void file.text().then(onImport)
                                    e.target.value = "" // the same file can be picked again
                                }}
                            />
                        </>
                    )}
                </div>
            )}
            {/* last and apart from the others, so it is not clicked by mistake */}
            {onDeleteTracker && (
                <Button type="button" variant="outline" className="w-full gap-2 border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={onDeleteTracker} disabled={disabled}>
                    <RiDeleteBinLine aria-hidden className="size-5" /> {t("delete_tracker")}
                </Button>
            )}
        </ControlPanelCard>
        )}

        <CollapsibleSideCard title={filtersTitle} label={t("filters")}>
        <div className="flex flex-col gap-4" role="search">
            {typeof tasksCount === "number" && <div className="text-sm font-medium">{t("tasks")}: {tasksCount}</div>}

            <div className="flex flex-col gap-1.5">
                <Label>{t("archive")}</Label>
                <Select disabled={disabled} value={String(filters.archived)} onValueChange={v => update({ archived: v === "true" })}>
                    <SelectTrigger className="w-full border border-solid border-input">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="false">{t("unarchived_tasks")}</SelectItem>
                        <SelectItem value="true">{t("archived_tasks")}</SelectItem>
                    </SelectContent>
                </Select>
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

            <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1.5">
                    <Label>{t("order")}</Label>
                    <Select disabled={disabled} value={filters.order} onValueChange={order => update({ order: order as TasksFiltersT["order"] })}>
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
                                className="inline-flex items-center gap-1 rounded-full bg-secondary text-secondary-foreground px-2.5 py-1 text-xs hover:bg-secondary/80 disabled:pointer-events-none disabled:opacity-50"
                            >
                                <span>{chip.label}</span>
                                <RiCloseLine aria-hidden />
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            <Button type="button" variant="secondary" onClick={resetFilters} disabled={disabled || chips.length === 0}>
                {t("reset_filters")}
            </Button>
        </div>
        </CollapsibleSideCard>
    </>)
}
