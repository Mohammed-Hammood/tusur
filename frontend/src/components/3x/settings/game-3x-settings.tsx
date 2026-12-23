"use client";
import { useTranslation } from "react-i18next";
import type { IconType } from "react-icons";
import { RiGlobalLine, RiGroupLine, RiRestartLine, RiRobot2Line, RiTeamLine } from "react-icons/ri";
import { Button, Separator } from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib";
import type { GameModeT } from "../types";
import { CollapsibleSideCard } from "@/components/shared/side-card";

interface Props {
    mode: GameModeT;
    onModeChange: (mode: GameModeT) => void;
    onNewGame: () => void;
    onResetScores: () => void;
    /** Shown only for admins. */
    onOpenGroup?: () => void;
}

const MODES: { value: GameModeT; icon: IconType; title: string; hint: string }[] = [
    { value: "one-player", icon: RiRobot2Line, title: "one_player", hint: "one_player_hint" },
    { value: "two-players", icon: RiGroupLine, title: "two_players", hint: "two_players_hint" },
    { value: "online", icon: RiGlobalLine, title: "online", hint: "online_hint" },
];

export function Game3XSettings({ mode, onModeChange, onNewGame, onResetScores, onOpenGroup }: Props) {
    const { t } = useTranslation("3x");

    return (
        <CollapsibleSideCard title={t("settings")} label={t("settings")}>
                <div className="flex flex-col gap-2">
                    <span id="game-mode-label" className="text-sm font-semibold">{t("game_mode")}</span>
                    <div role="radiogroup" aria-labelledby="game-mode-label" className="grid grid-cols-1 gap-2">
                        {MODES.map((m) => {
                            const active = mode === m.value;
                            const Icon = m.icon;
                            return (
                                <button
                                    key={m.value}
                                    type="button"
                                    role="radio"
                                    aria-checked={active}
                                    onClick={() => !active && onModeChange(m.value)}
                                    className={cn(
                                        "flex items-center gap-3 rounded-lg border p-3 text-start transition-colors",
                                        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                                        active
                                            ? "border-highlight bg-highlight/10"
                                            : "border-input hover:bg-accent hover:text-accent-foreground",
                                    )}
                                >
                                    <span className={cn(
                                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                                        active ? "bg-highlight/15 text-highlight" : "bg-muted text-muted-foreground",
                                    )}>
                                        <Icon aria-hidden className="size-4" />
                                    </span>
                                    <span className="flex flex-col">
                                        <span className="text-sm font-bold">{t(m.title)}</span>
                                        <span className="text-xs opacity-70">{t(m.hint)}</span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="flex flex-wrap gap-2">
                    {/* an online game is not restarted from here: it has a rematch and a resignation */}
                    {mode !== "online" && (
                        <>
                            <Button type="button" onClick={onNewGame} className="flex-1 gap-2">
                                <RiRestartLine aria-hidden />
                                {t("new_game")}
                            </Button>
                            <Button type="button" variant="outline" onClick={onResetScores} className="flex-1">
                                {t("reset_scores")}
                            </Button>
                        </>
                    )}
                    {onOpenGroup && (
                        <Button type="button" variant="secondary" onClick={onOpenGroup} className="w-full gap-2">
                            <RiTeamLine aria-hidden />
                            {t("group")}
                        </Button>
                    )}
                </div>

                <Separator />

                <div className="flex flex-col gap-2">
                    <span className="text-sm font-semibold">{t("how_to_play")}</span>
                    <ol className="flex list-decimal flex-col gap-1.5 ps-5 text-xs leading-relaxed opacity-80">
                        <li>{t("rule_move")}</li>
                        <li>{t("rule_win")}</li>
                        <li>{t("rule_locked")}</li>
                    </ol>
                </div>
        </CollapsibleSideCard>
    );
}
