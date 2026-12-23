'use client';
import { useEffect, useRef } from "react";
import { RiDeleteBack2Line, RiFileList3Line, RiFlashlightFill, RiRestartLine } from "react-icons/ri";
import {
    Button,
    Tabs,
    TabsList,
    TabsTrigger,
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/shared/shadcn-ui";
import { CollapsibleSideCard, SideCard } from "@/components/shared/side-card";
import { cn } from "@/shared/lib";
import { FunMathBoard } from "./fun-math-board";
import { LEVEL_RULES, LEVELS, type Level, type LogType } from "./fun-math-logic";
import type { FunMathT } from "./use-fun-math";

type Props = { game: FunMathT };

/** The pieces keep their colors (green: you, red: the computer) in mid tones that read on light and dark themes. */
const USER_TEXT = "text-emerald-500";
const COMP_TEXT = "text-red-500";

/** Side card: round, both positions, whose turn it is, and a new game. */
export function FunMathStatus({ game: g }: Props) {
    const { t } = g;
    const record = g.record[g.level] ?? { won: 0, lost: 0 };
    const computerThinking = g.turn === "comp" && g.gameStatus === "playing";
    return (
        <SideCard className="gap-3">
            <div className="flex items-center justify-between gap-2 text-sm">
                <span className="font-medium">{t("round")} {g.round + 1}</span>
                <span
                    aria-live="polite"
                    className={cn("font-semibold", g.turn === "user" ? cn(USER_TEXT, "animate-pulse") : COMP_TEXT)}
                >
                    {g.gameStatus !== "playing"
                        ? (g.gameStatus === "won" ? t("you_win") : t("you_lose"))
                        : g.turn === "user" ? `▶ ${t("your_turn")}` : `⏳ ${t("cpu_thinking")}`}
                </span>
            </div>
            <ul className="grid grid-cols-2 gap-2 text-center">
                <li className="flex flex-col rounded-md border p-2">
                    <span className="text-xs text-muted-foreground">{t("you")}</span>
                    <strong className={cn("text-xl tabular-nums", USER_TEXT)}>{g.userPos}</strong>
                </li>
                <li className="flex flex-col rounded-md border p-2">
                    <span className="text-xs text-muted-foreground">{t("cpu")}</span>
                    <strong className={cn("text-xl tabular-nums", COMP_TEXT)}>{g.compPos}</strong>
                </li>
            </ul>
            <p className="text-center text-xs text-muted-foreground">
                {t("record", { level: t(`level_${g.level}`) })}:{" "}
                <span className={cn("font-semibold tabular-nums", USER_TEXT)}>{t("wins", { count: record.won })}</span>
                {" · "}
                <span className={cn("font-semibold tabular-nums", COMP_TEXT)}>{t("losses", { count: record.lost })}</span>
            </p>
            <Button type="button" variant="secondary" className="gap-2" onClick={g.restartGame} disabled={computerThinking}>
                <RiRestartLine aria-hidden /> {t("new_game")}
            </Button>
        </SideCard>
    );
}

/** Side card: the level. Harder levels have more holes and fewer ladders; a new level starts a new game. */
export function FunMathLevel({ game: g }: Props) {
    const { t, i18n } = g;
    const rules = LEVEL_RULES[g.level];
    const computerThinking = g.turn === "comp" && g.gameStatus === "playing";
    return (
        <CollapsibleSideCard title={t("level")} label={t("level")}>
            <Tabs value={g.level} onValueChange={(next) => g.setLevel(next as Level)} dir={i18n.dir()}>
                <TabsList className="grid h-auto w-full grid-cols-3">
                    {LEVELS.map((level) => (
                        <TabsTrigger key={level} value={level} className="py-2 font-semibold" disabled={computerThinking}>
                            {t(`level_${level}`)}
                        </TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>
            <p className="text-xs text-muted-foreground">
                {t("level_rules", {
                    holes: `${rules.holes[0]}–${rules.holes[1]}`,
                    ladders: `${rules.ladders[0]}–${rules.ladders[1]}`,
                })}
            </p>
            <p className="text-xs text-muted-foreground">{t("level_hint")}</p>
        </CollapsibleSideCard>
    );
}

/** The board with its legend. */
export function FunMathBoardCard({ game: g }: Props) {
    const { t } = g;
    return (
        <section aria-label={t("board_label")} className="flex flex-col items-center gap-3 rounded-sm bg-card p-3 text-card-foreground">
            <div className="w-full max-w-[480px]">
                <FunMathBoard board={g.board} userPos={g.userPos} compPos={g.compPos} animUser={g.animUser} animComp={g.animComp} />
            </div>
            <div className="flex flex-wrap justify-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><span className="inline-block size-3 rounded bg-emerald-400" /> {t("legend_you")}</span>
                <span className="flex items-center gap-1"><span className="inline-block size-3 rounded bg-red-400" /> {t("legend_cpu")}</span>
                <span className="flex items-center gap-1"><span className="text-sm">🕳️</span> {t("legend_hole")}</span>
                <span className="flex items-center gap-1"><span className="text-sm">🪜</span> {t("legend_ladder")}</span>
            </div>
        </section>
    );
}

/** The equation: screen, the operators that must be used, number and operator keys, and Apply. */
export function FunMathControls({ game: g }: Props) {
    const { t } = g;
    const { nums, ops } = g.roundData;
    const userTurn = g.turn === "user" && g.gameStatus === "playing";
    const keyClass = "size-10 text-lg font-black tabular-nums";

    return (
        <section aria-label={t("equation_label")} className="flex flex-col gap-3 rounded-sm bg-card p-3 text-card-foreground">
            <div dir="ltr" className="flex min-h-12 items-center gap-2 rounded-xl border bg-muted px-4 py-2 font-mono text-lg tracking-widest">
                <span className="flex-1 text-end" aria-live="polite">
                    {g.screen || <span className="text-sm tracking-normal text-muted-foreground">{t("enter_equation")}</span>}
                </span>
                {g.screen && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 text-muted-foreground hover:text-destructive"
                        onClick={g.pressBack}
                        aria-label={t("erase")}
                        title={t("erase")}
                    >
                        <RiDeleteBack2Line className="size-5" aria-hidden />
                    </Button>
                )}
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{t("must_use")}:</span>
                {ops.map((op) => (
                    <span
                        key={op}
                        className={cn(
                            "rounded border px-2 py-0.5 font-bold",
                            g.usedOps.has(op) ? "border-border line-through opacity-60" : "border-highlight text-highlight",
                        )}
                    >
                        {op}
                    </span>
                ))}
            </div>

            <div dir="ltr" className="flex flex-wrap gap-2">
                {nums.map((n) => (
                    <Button
                        key={n}
                        type="button"
                        variant="secondary"
                        className={keyClass}
                        onClick={() => g.pressNum(n)}
                        disabled={g.usedNums.has(n) || !g.expectNum || !userTurn}
                    >
                        {n}
                    </Button>
                ))}
            </div>

            <div dir="ltr" className="flex flex-wrap gap-2">
                {ops.map((op) => (
                    <Button
                        key={op}
                        type="button"
                        variant="outline"
                        className={cn(keyClass, "border-highlight text-highlight")}
                        onClick={() => g.pressOp(op)}
                        disabled={g.usedOps.has(op) || !g.expectOp || !userTurn}
                    >
                        {op}
                    </Button>
                ))}
            </div>

            <Button type="button" size="lg" className="w-full gap-2 font-black uppercase tracking-widest" onClick={g.applyUserMove} disabled={!g.canApply}>
                {g.canApply ? <><RiFlashlightFill aria-hidden /> {t("apply_move")}</> : t("use_all_operators")}
            </Button>
        </section>
    );
}

const LOG_COLOR: Record<LogType, string> = {
    user: USER_TEXT,
    comp: COMP_TEXT,
    event: "text-amber-500",
    win: "font-semibold text-highlight",
    error: "text-destructive",
    info: "text-muted-foreground",
};

/** Side card: every move and event of the game, the newest at the bottom. */
export function FunMathLog({ game: g }: Props) {
    const { t, log } = g;
    const listRef = useRef<HTMLDivElement>(null);

    // keep the newest entry in view
    useEffect(() => {
        if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
    }, [log]);

    return (
        <CollapsibleSideCard
            title={<span className="flex items-center gap-2"><RiFileList3Line aria-hidden /> {t("log_label")}</span>}
            label={t("log_label")}
        >
            <div ref={listRef} role="log" aria-label={t("log_label")} className="max-h-60 min-h-24 space-y-1 overflow-y-auto text-xs">
                {log.length === 0 && <p className="py-6 text-center text-muted-foreground">{t("log_placeholder")}</p>}
                {log.map((entry) => (
                    <p key={entry.id} className={LOG_COLOR[entry.type]}>{entry.msg}</p>
                ))}
            </div>
        </CollapsibleSideCard>
    );
}

/** When the game ends: who won and why, with Play again. Closing it leaves the final board on screen. */
export function FunMathResultDialog({ game: g }: Props) {
    const { t } = g;
    return (
        <Dialog open={g.resultOpen} onOpenChange={g.setResultOpen}>
            <DialogContent closeLabel={t("close")} className="max-w-sm rounded-2xl p-8 text-center">
                <DialogHeader className="items-center sm:text-center">
                    <div className="text-6xl" aria-hidden>{g.gameStatus === "won" ? "🏆" : "💀"}</div>
                    <DialogTitle className="text-2xl font-black">
                        {g.gameStatus === "won" ? t("you_win") : t("you_lose")}
                    </DialogTitle>
                    <DialogDescription className="text-base">{g.statusMsg}</DialogDescription>
                </DialogHeader>
                <div className="flex flex-wrap justify-center gap-3">
                    <Button type="button" className="font-black uppercase tracking-widest" onClick={g.restartGame}>
                        {t("play_again")}
                    </Button>
                    <Button type="button" variant="secondary" className="font-black uppercase tracking-widest" onClick={() => g.setResultOpen(false)}>
                        {t("close")}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
