'use client';
import { useEffect, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useTranslation } from "react-i18next";
import { Pause, Play, RotateCcw, Settings, Trophy, X } from "lucide-react";
import {
    Button,
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogPortal,
    DialogTitle,
} from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib";
import type { BoardSizeName, GameMode, Level } from "../lib/snake-logic";
import { SnakeBoard } from "./snake-board";
import { SnakeDPad } from "./snake-dpad";
import { LEVELS, MODES, Segment, SIZES } from "./snake-segment";
import { useBestScore } from "../hooks/use-best-score";
import { useSnakeGame } from "../hooks/use-snake-game";

interface SnakeGameProps {
    onClose: () => void;
    /** Mode, level and board size are chosen on the start page too, so they live there. */
    mode: GameMode;
    level: Level;
    boardSize: BoardSizeName;
    onModeChange: (mode: GameMode) => void;
    onLevelChange: (level: Level) => void;
    onBoardSizeChange: (size: BoardSizeName) => void;
    /** background color chosen on the landing page */
    bgColor: string;
    /** true when that background is light (white / silver) */
    light: boolean;
}

/** Full class names, so Tailwind can see them. The board also shrinks to fit the screen. */
const BOARD_WIDTH: Record<BoardSizeName, string> = {
    small: "[--board:min(92vw,50dvh,320px)]",
    normal: "[--board:min(92vw,58dvh,440px)]",
    large: "[--board:min(92vw,64dvh,560px)]",
};

// the game covers the site header, and its dialogs sit on top of the game
const Z_GAME = "z-10000";
const Z_DIALOG = "z-10001";

// ── main component ─────────────────────────────────────────────────────────────

export default function SnakeGame({
    onClose, bgColor, light, mode, level, boardSize, onModeChange, onLevelChange, onBoardSizeChange,
}: SnakeGameProps) {
    const { t, i18n } = useTranslation("snake");
    const dir = i18n.dir();

    const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
    const [manualPause, setManualPause] = useState<boolean>(false);

    // the snake is paused while the settings are open, or when the player pauses it
    const paused = settingsOpen || manualPause;
    const { snake, food, score, status, started, steer, reset } = useSnakeGame({ mode, level, paused });
    const { best, submit, record } = useBestScore(mode === "play" ? level : "training");

    const canPause = mode === "play" && started && status === "playing";

    function restart(): void {
        setManualPause(false);
        reset();
    }

    // changing the mode or the level starts a new game (the board size doesn't)
    function changeMode(next: GameMode): void {
        if (next === mode) return;
        onModeChange(next);
        restart();
    }

    function changeLevel(next: Level): void {
        if (next === level) return;
        onLevelChange(next);
        restart();
    }

    // record the score when the game ends
    useEffect(() => {
        if (status !== "playing" && score > 0) submit(score);
    }, [status, score, submit]);
    // the game that just ended set the record
    const newBest = status !== "playing" && score > 0 && record === score;

    // P pauses / resumes the game
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key.toLowerCase() !== "p" || e.ctrlKey || e.metaKey || e.altKey || settingsOpen || !canPause) return;
            setManualPause((p) => !p);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [canPause, settingsOpen]);

    // pause automatically when the player leaves the tab
    useEffect(() => {
        if (!canPause) return;
        const onHidden = () => document.hidden && setManualPause(true);
        document.addEventListener("visibilitychange", onHidden);
        return () => document.removeEventListener("visibilitychange", onHidden);
    }, [canPause]);

    // ── theme (text outside the dialogs follows the page background) ────────────
    // the title takes the theme's main color, like the accents of the other apps
    const titleColor = "text-highlight";
    const mutedColor = light ? "text-gray-700" : "text-white/70";
    const barClass = light ? "border-black/20 bg-black/10" : "border-white/20 bg-card/10 text-card-foreground";

    const gameOver = status !== "playing";

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogPortal>
                <DialogPrimitive.Content
                    aria-describedby={undefined}
                    className={cn(
                        "fixed inset-0 overflow-y-auto outline-hidden duration-300 data-[state=open]:animate-in data-[state=open]:fade-in-0",
                        Z_GAME,
                    )}
                    style={{ backgroundColor: bgColor, color: light ? "#111111" : "#ffffff" }}
                >
                    {/* close button (top end: right in LTR, left in RTL) */}
                    <DialogPrimitive.Close asChild>
                        <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="fixed inset-e-3 top-3 z-10 gap-1 font-bold shadow-lg"
                        >
                            <X className="size-4" aria-hidden />
                            {t("close")}
                        </Button>
                    </DialogPrimitive.Close>

                    <div className={cn("flex min-h-full select-none flex-col items-center gap-3 px-3 pb-8 pt-16", BOARD_WIDTH[boardSize])}>
                        <DialogPrimitive.Title asChild>
                            <h1 className={cn("text-3xl font-black tracking-tight", titleColor)}>{t("page_title")}</h1>
                        </DialogPrimitive.Title>

                        {/* toolbar */}
                        <div className={cn("flex w-(--board) items-center justify-between gap-2 rounded-xl border px-3 py-2", barClass)}>
                            <div className="flex flex-col text-sm leading-tight sm:flex-row sm:items-center sm:gap-4">
                                <span>
                                    {t("scores")}: <strong className="text-lg tabular-nums">{score}</strong>
                                </span>
                                <span className="flex items-center gap-1 opacity-80">
                                    <Trophy className="size-3.5 text-amber-400" aria-hidden />
                                    {t("best")}: <strong className="tabular-nums">{Math.max(best, score)}</strong>
                                </span>
                            </div>
                            <div className="flex gap-1">
                                {canPause && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="size-9"
                                        aria-label={t(manualPause ? "resume" : "pause")}
                                        onClick={() => setManualPause((p) => !p)}
                                    >
                                        {manualPause ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
                                    </Button>
                                )}
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="size-9"
                                    aria-label={t("reset")}
                                    title={t("reset")}
                                    onClick={restart}
                                >
                                    <RotateCcw className="size-4" aria-hidden />
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="size-9"
                                    aria-label={t("settings")}
                                    title={t("settings")}
                                    onClick={() => setSettingsOpen(true)}
                                >
                                    <Settings className="size-4" aria-hidden />
                                </Button>
                            </div>
                        </div>

                        {/* board (swipe on touch screens) */}
                        <div className="relative">
                            <SnakeBoard
                                snake={snake}
                                food={food}
                                showFood={!gameOver}
                                label={t("page_title")}
                                onSwipe={steer}
                            />
                            {manualPause && !gameOver && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl bg-black/60 text-white backdrop-blur-[2px]">
                                    <span className="text-2xl font-black">{t("paused")}</span>
                                    <Button
                                        type="button"
                                        className="gap-2 font-bold"
                                        onClick={() => setManualPause(false)}
                                    >
                                        <Play className="size-4" aria-hidden />
                                        {t("resume")}
                                    </Button>
                                </div>
                            )}
                        </div>

                        {!started && !gameOver && (
                            <p className={cn("w-(--board) text-center text-sm", mutedColor)}>
                                {t(mode === "play" ? "hint_play" : "hint_training")}
                                {mode === "play" && <span className="mt-1 block text-xs opacity-80">{t("hint_swipe")}</span>}
                            </p>
                        )}

                        {/* on-screen arrows (touch screens) */}
                        {!gameOver && <SnakeDPad onSteer={steer} getLabel={(d) => t(`move_${d}`)} />}
                    </div>
                </DialogPrimitive.Content>
            </DialogPortal>

            {/* settings */}
            <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
                <DialogContent
                    aria-describedby={undefined}
                    closeLabel={t("close")}
                    overlayClassName={Z_DIALOG}
                    className={cn("max-w-sm space-y-1 rounded-2xl", Z_DIALOG)}
                >
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-black">{t("settings")}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-5">
                        <Segment label={t("mode")} value={mode} options={[...MODES]} onChange={changeMode} getLabel={(m) => t(`mode_${m}`)} dir={dir} />
                        {mode === "play" && (
                            <Segment label={t("level")} value={level} options={[...LEVELS]} onChange={changeLevel} getLabel={(l) => t(`level_${l}`)} dir={dir} />
                        )}
                        <Segment label={t("size")} value={boardSize} options={[...SIZES]} onChange={onBoardSizeChange} getLabel={(s) => t(`size_${s}`)} dir={dir} />
                        <Button
                            type="button"
                            className="w-full font-black uppercase tracking-widest"
                            onClick={() => setSettingsOpen(false)}
                        >
                            {t("done")}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* game over: must be answered (play again / close) */}
            <Dialog open={gameOver}>
                <DialogContent
                    hideCloseButton
                    overlayClassName={Z_DIALOG}
                    className={cn("max-w-sm rounded-2xl p-8 text-center", Z_DIALOG)}
                    onEscapeKeyDown={(e) => {
                        e.preventDefault();
                        onClose();
                    }}
                    onPointerDownOutside={(e) => e.preventDefault()}
                    onInteractOutside={(e) => e.preventDefault()}
                >
                    <DialogHeader className="items-center sm:text-center">
                        <div className="text-6xl" aria-hidden>{status === "won" ? "🏆" : "😞"}</div>
                        <DialogTitle className="text-2xl font-black">
                            {status === "won" ? t("you_won") : t("you_lost")}
                        </DialogTitle>
                        <DialogDescription className="text-base">
                            {t("scores")}: <strong className="text-foreground">{score}</strong>
                        </DialogDescription>
                        {newBest && (
                            <p className="flex items-center gap-1 text-sm font-bold text-amber-600">
                                <Trophy className="size-4" aria-hidden /> {t("new_best")}
                            </p>
                        )}
                    </DialogHeader>
                    <div className="flex flex-wrap justify-center gap-3">
                        <Button
                            type="button"
                            className="font-black uppercase tracking-widest"
                            onClick={restart}
                        >
                            {t("play_again")}
                        </Button>
                        <Button type="button" variant="destructive" className="font-black uppercase tracking-widest" onClick={onClose}>
                            {t("close")}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </Dialog>
    );
}
