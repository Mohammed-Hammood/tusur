"use client";
import { useTranslation } from "react-i18next";
import { RiFocus3Line, RiPlayFill, RiRestartLine, RiTimerLine, RiTrophyLine } from "react-icons/ri";
import {
    Button,
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    Tabs,
    TabsList,
    TabsTrigger,
} from "@/components/shared/shadcn-ui";
import { CollapsibleSideCard, SideCard } from "@/components/shared/side-card";
import { cn } from "@/shared/lib";
import { bestKey, MODES, SIZES, type Cell, type GridMode, type GridSize } from "../lib/number-grid-logic";
import type { NumberGridT } from "../hooks/use-number-grid";
import { formatSecondsDecimal } from "@/shared/lib/datetime"

type Props = { game: NumberGridT };

/**
 * The second sequence ("two_way" mode) differs by color AND by style (underlined, italic),
 * so it never depends on seeing colors.
 */
const SERIES_B = "italic underline decoration-2 underline-offset-4 text-highlight";

/** A number as it looks on the grid (used for the "Find" badge too). */
function NumberLabel({ cell, className }: { cell: Cell; className?: string }) {
    return <span className={cn("tabular-nums", cell.series === "b" && SERIES_B, className)}>{cell.value}</span>;
}

/** Side card: time, the number to find, progress, mistakes and the main button. */
export function NumberGridStatus({ game: g }: Props) {
    const { t, i18n } = useTranslation("number-grid");
    return (
        <SideCard className="gap-3">
            <div className="flex items-end justify-between gap-2">
                <div className="flex flex-col">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground"><RiTimerLine aria-hidden /> {t("time")}</span>
                    <span dir="ltr" className="text-3xl font-bold tabular-nums [direction:ltr]">
                        {t("seconds", { value: formatSecondsDecimal(g.elapsedMs, i18n.language) })}
                    </span>
                </div>
                {g.target && (
                    <div className="flex flex-col items-center" aria-live="polite">
                        <span className="text-xs text-muted-foreground">{t("find")}</span>
                        <span className="flex size-12 items-center justify-center rounded-md border-2 border-highlight text-2xl font-black">
                            <NumberLabel cell={g.target} />
                        </span>
                    </div>
                )}
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
                <span>{t("found", { found: g.found, total: g.total })}</span>
                <span className={cn(g.mistakes > 0 && "font-semibold text-destructive")}>{t("mistakes", { count: g.mistakes })}</span>
            </div>
            {g.status === "playing" ? (
                <Button type="button" variant="secondary" className="gap-2" onClick={g.start}>
                    <RiRestartLine aria-hidden /> {t("restart")}
                </Button>
            ) : (
                <Button type="button" className="gap-2" onClick={g.start}>
                    <RiPlayFill aria-hidden /> {t(g.status === "done" ? "play_again" : "start")}
                </Button>
            )}
        </SideCard>
    );
}

/** Side card: grid size and mode. Changing them goes back to the start screen. */
export function NumberGridLevel({ game: g }: Props) {
    const { t, i18n } = useTranslation("number-grid");
    const dir = i18n.dir();
    const half = Math.floor(g.total / 2);
    return (
        <CollapsibleSideCard title={t("level")} label={t("level")}>
            <div className="space-y-2">
                <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("size_label")}</span>
                <Tabs value={String(g.size)} onValueChange={(next) => g.changeSize(Number(next) as GridSize)} dir={dir}>
                    <TabsList className="grid h-auto w-full grid-cols-5">
                        {SIZES.map((size) => (
                            <TabsTrigger key={size} value={String(size)} className="px-1 py-2 font-semibold tabular-nums" aria-label={t("size_option", { size })}>
                                <span dir="ltr">{size}×{size}</span>
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
            </div>
            <div className="space-y-2">
                <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("mode_label")}</span>
                <Tabs value={g.mode} onValueChange={(next) => g.changeMode(next as GridMode)} dir={dir}>
                    <TabsList className="grid h-auto w-full grid-cols-2">
                        {MODES.map((mode) => (
                            <TabsTrigger key={mode} value={mode} className="py-2 font-semibold">{t(`mode_${mode}`)}</TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
                <p className="text-xs text-muted-foreground">
                    {g.mode === "classic"
                        ? t("mode_classic_hint", { total: g.total })
                        : t("mode_two_way_hint", { last: half, prev: half - 1 })}
                </p>
            </div>
            <p className="text-xs text-muted-foreground">{t("level_hint")}</p>
        </CollapsibleSideCard>
    );
}

/** Side card: the best time of every size in the current mode (the current size is highlighted). */
export function NumberGridBest({ game: g }: Props) {
    const { t, i18n } = useTranslation("number-grid");
    return (
        <CollapsibleSideCard
            title={<span className="flex items-center gap-2"><RiTrophyLine aria-hidden /> {t("best_title")}</span>}
            label={t("best_title")}
        >
            <ul className="grid grid-cols-5 gap-1.5">
                {SIZES.map((size) => {
                    const ms = g.best[bestKey(size, g.mode)];
                    return (
                        <li
                            key={size}
                            className={cn(
                                "flex flex-col items-center gap-0.5 rounded-md border px-1 py-2 text-center",
                                size === g.size ? "border-highlight bg-highlight/10" : "border-border",
                            )}
                        >
                            <span dir="ltr" className="text-[11px] text-muted-foreground">{size}×{size}</span>
                            <span dir="ltr" className="text-sm font-semibold tabular-nums">
                                {ms === undefined ? "—" : formatSecondsDecimal(ms, i18n.language)}
                            </span>
                        </li>
                    );
                })}
            </ul>
            <p className="text-xs text-muted-foreground">{t("best_hint", { mode: t(`mode_${g.mode}`) })}</p>
        </CollapsibleSideCard>
    );
}

/** Text size of the numbers for each grid size, so they fill their cells. */
const CELL_TEXT: Record<GridSize, string> = {
    3: "text-4xl sm:text-5xl",
    4: "text-3xl sm:text-4xl",
    5: "text-2xl sm:text-3xl",
    6: "text-xl sm:text-2xl",
    7: "text-lg sm:text-xl",
};

/** The grid. Before Start it is hidden behind a "Ready?" card, so it can't be studied before the timer runs. */
export function NumberGridBoard({ game: g }: Props) {
    const { t } = useTranslation("number-grid");
    const columns = { gridTemplateColumns: `repeat(${g.size}, minmax(0, 1fr))` };

    return (
        <section aria-label={t("grid_label")} className="flex flex-col items-center gap-3 rounded-sm bg-card p-3 text-card-foreground">
            <div className="relative w-full max-w-[560px]">
                {g.status === "idle" ? (
                    <div className="grid aspect-square w-full gap-1.5 sm:gap-2" style={columns} aria-hidden>
                        {Array.from({ length: g.total }, (_, i) => (
                            <span key={i} className="rounded-lg border bg-muted" />
                        ))}
                    </div>
                ) : (
                    <div dir="ltr" role="group" aria-label={t("grid_label")} className="grid aspect-square w-full gap-1.5 sm:gap-2" style={columns}>
                        {g.grid.map((cell) => {
                            const done = g.isFound(cell);
                            const miss = g.missId === cell.id;
                            return (
                                <button
                                    key={cell.id}
                                    type="button"
                                    onClick={() => g.tap(cell)}
                                    disabled={g.status !== "playing" || done}
                                    aria-label={cell.series === "b" ? t("cell_second", { value: cell.value }) : String(cell.value)}
                                    className={cn(
                                        "flex min-w-0 select-none items-center justify-center rounded-lg border bg-background font-bold transition-colors duration-150",
                                        "hover:border-highlight focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                                        "disabled:cursor-default disabled:hover:border-border",
                                        CELL_TEXT[g.size],
                                        done && "opacity-25",
                                        miss && "border-destructive bg-destructive/15",
                                    )}
                                >
                                    <NumberLabel cell={cell} />
                                </button>
                            );
                        })}
                    </div>
                )}

                {g.status === "idle" && (
                    <div className="absolute inset-0 flex items-center justify-center p-4">
                        <div className="flex max-w-xs flex-col items-center gap-3 rounded-xl border bg-card p-6 text-center shadow-xl">
                            <RiFocus3Line aria-hidden className="size-10 text-highlight" />
                            <h2 className="text-xl font-bold">{t("ready_title")}</h2>
                            <p className="text-sm text-muted-foreground">{t("ready_hint")}</p>
                            <Button type="button" size="lg" className="w-full gap-2" onClick={g.start}>
                                <RiPlayFill aria-hidden /> {t("start")}
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}

/** When the grid is finished: the time, the mistakes and whether it is a new best. */
export function NumberGridResultDialog({ game: g }: Props) {
    const { t, i18n } = useTranslation("number-grid");
    const best = g.best[bestKey(g.size, g.mode)];
    return (
        <Dialog open={g.resultOpen} onOpenChange={g.setResultOpen}>
            <DialogContent closeLabel={t("close")} className="max-w-sm rounded-2xl p-8 text-center">
                <DialogHeader className="items-center sm:text-center">
                    <div className="text-6xl" aria-hidden>{g.newBest ? "🏆" : "🎯"}</div>
                    <DialogTitle className="text-2xl font-black">{t(g.newBest ? "new_best" : "result_title")}</DialogTitle>
                    <DialogDescription className="text-base">
                        {t("result_time", { time: formatSecondsDecimal(g.elapsedMs, i18n.language) })}
                    </DialogDescription>
                    <p className="text-sm text-muted-foreground">
                        {t("mistakes", { count: g.mistakes })}
                        {best !== undefined && !g.newBest && <> · {t("best_was", { time: formatSecondsDecimal(best, i18n.language) })}</>}
                    </p>
                </DialogHeader>
                <div className="flex flex-wrap justify-center gap-3">
                    <Button type="button" className="gap-2 font-bold" onClick={g.start}>
                        <RiPlayFill aria-hidden /> {t("play_again")}
                    </Button>
                    <Button type="button" variant="secondary" className="font-bold" onClick={() => g.setResultOpen(false)}>
                        {t("close")}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
