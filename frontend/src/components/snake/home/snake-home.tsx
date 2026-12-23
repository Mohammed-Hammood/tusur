'use client';
import { AppHeading } from "@/components/shared/app-heading";
import { useState } from "react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import { RiGamepadLine, RiTrophyLine } from "react-icons/ri";
import { BackgroundPicker, DEFAULT_BG } from "@/components/shared/background-picker";
import type { BgColor } from "@/components/shared/background-picker";
import { PathBar } from "@/components/shared/path-bar";
import { Button } from "@/components/shared/shadcn-ui";
import { CollapsibleSideCard, SideCard, SideColumn, SideLayout } from "@/components/shared/side-card";
import { cn } from "@/shared/lib";
import type { BoardSizeName, GameMode, Level } from "../lib/snake-logic";
import { SnakeBoard } from "../game/snake-board";
import { LEVELS, MODES, Segment, SIZES } from "../game/snake-segment";
import { useBestScore } from "../hooks/use-best-score";

// the game is only needed after the button is clicked, so it is loaded on demand
const SnakeGame = dynamic(() => import("../game/snake-game"), { ssr: false });

/** A still snake for the preview card (cell numbers on the 10 × 10 board). */
const PREVIEW_SNAKE = [44, 43, 42, 32, 22];
const PREVIEW_FOOD = 47;

/** The best score of one level (or of the training mode), saved on this device. */
function BestScore({ scoreKey, label, active }: { scoreKey: string; label: string; active: boolean }) {
    const { best } = useBestScore(scoreKey);
    return (
        <li
            className={cn(
                "flex flex-col items-center gap-0.5 rounded-md border p-2 text-center",
                active ? "border-highlight bg-highlight/10" : "border-border",
            )}
        >
            <span className="text-xs text-muted-foreground">{label}</span>
            <span className="text-xl font-bold tabular-nums">{best}</span>
        </li>
    );
}

/**
 * Start page of the snake game, laid out like the other apps: side column (title, settings, how to play) |
 * a preview in the chosen background, the best scores and the start button. The game itself opens full screen.
 */
export default function SnakeHome() {
    const { t, i18n } = useTranslation("snake");
    const dir = i18n.dir();
    const [bg, setBg] = useState<BgColor>(DEFAULT_BG);
    const [open, setOpen] = useState<boolean>(false);
    const [mode, setMode] = useState<GameMode>("play");
    const [level, setLevel] = useState<Level>("middle");
    const [boardSize, setBoardSize] = useState<BoardSizeName>("normal");

    const activeScore = mode === "play" ? level : "training";

    return (
        <>
            <main className="flex flex-col gap-2.5">
                <PathBar />
                <SideLayout>
                    <SideColumn>
                        <SideCard className="gap-1">
                            <AppHeading icon="snake">{t("page_title")}</AppHeading>
                            <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                        </SideCard>

                        <CollapsibleSideCard title={t("settings")} label={t("settings")}>
                            <div className="flex flex-col gap-5">
                                <Segment label={t("mode")} value={mode} options={[...MODES]} onChange={setMode} getLabel={(m) => t(`mode_${m}`)} dir={dir} />
                                {mode === "play" && (
                                    <Segment label={t("level")} value={level} options={[...LEVELS]} onChange={setLevel} getLabel={(l) => t(`level_${l}`)} dir={dir} />
                                )}
                                <Segment label={t("size")} value={boardSize} options={[...SIZES]} onChange={setBoardSize} getLabel={(s) => t(`size_${s}`)} dir={dir} />
                                <BackgroundPicker
                                    value={bg}
                                    onChange={setBg}
                                    title={t("background_color")}
                                    getLabel={(key) => t(`color_${key}`)}
                                />
                            </div>
                        </CollapsibleSideCard>

                        <CollapsibleSideCard title={t("how_to_play")} label={t("how_to_play")}>
                            <ol className="flex list-decimal flex-col gap-1.5 ps-5 text-sm leading-relaxed text-muted-foreground">
                                <li>{t("rule_eat")}</li>
                                <li>{t("rule_walls")}</li>
                                <li>{t("rule_win")}</li>
                                <li>{t("hint_swipe")}</li>
                            </ol>
                        </CollapsibleSideCard>
                    </SideColumn>

                    <section className="mx-auto flex w-full max-w-[900px] min-w-0 flex-col gap-3">
                        <div className="flex flex-col items-center gap-4 rounded-sm bg-card p-3 text-card-foreground">
                            {/* what the game looks like with the chosen background */}
                            <div
                                aria-hidden
                                className="pointer-events-none flex w-full justify-center rounded-md p-6 transition-colors duration-300 [--board:min(70vw,260px)]"
                                style={{ backgroundColor: bg.value }}
                            >
                                <SnakeBoard snake={PREVIEW_SNAKE} food={PREVIEW_FOOD} showFood label="" onSwipe={() => {}} />
                            </div>

                            <div className="flex w-full flex-col gap-2">
                                <h2 className="flex items-center gap-2 text-sm font-medium">
                                    <RiTrophyLine aria-hidden className="text-highlight" /> {t("best_scores")}
                                </h2>
                                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                    {LEVELS.map((key) => (
                                        <BestScore key={key} scoreKey={key} label={t(`level_${key}`)} active={activeScore === key} />
                                    ))}
                                    <BestScore scoreKey="training" label={t("mode_training")} active={activeScore === "training"} />
                                </ul>
                            </div>

                            <Button type="button" size="lg" className="w-full gap-2 sm:w-auto sm:min-w-60" onClick={() => setOpen(true)}>
                                <RiGamepadLine aria-hidden className="size-5" />
                                {t("open_game")}
                            </Button>
                        </div>
                    </section>
                </SideLayout>
            </main>

            {open && (
                <SnakeGame
                    onClose={() => setOpen(false)}
                    bgColor={bg.value}
                    light={bg.light}
                    mode={mode}
                    level={level}
                    boardSize={boardSize}
                    onModeChange={setMode}
                    onLevelChange={setLevel}
                    onBoardSizeChange={setBoardSize}
                />
            )}
        </>
    );
}
