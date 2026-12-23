"use client";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RiRobot2Fill, RiUser3Fill } from "react-icons/ri";
import { Button } from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib";
import type { Owner, PlayMode, Scores } from "../types";

export type Game3XResultFormPropsT = {
    onClose: () => void;
    playMode: PlayMode;
    winner: Owner | null;
    scores: Scores;
    /** Starts a new game; called when the visitor chooses "Play again". */
    resetGame: () => void;
};

/** Shows who won and the scores, and offers a new game. Texts live in 3x.json. */
export function Game3XResultForm({ onClose, playMode, winner, scores, resetGame }: Game3XResultFormPropsT): JSX.Element {
    const { t } = useTranslation("3x");
    const single = playMode === "one-player";

    // The game is reset right when "Play again" is pressed, but the modal still plays its closing animation:
    // keep what it showed when it opened, so the result does not change in the middle of that animation.
    const [result] = useState<{ winner: Owner | null; scores: Scores }>({ winner, scores });

    const playAgain = (): void => {
        resetGame();
        onClose();
    };

    const names: Record<Owner, string> = {
        black: single ? t("you") : t("player_1"),
        blue: single ? t("computer") : t("player_2"),
    };

    const message = !result.winner
        ? ""
        : single
          ? result.winner === "blue"
              ? t("computer_wins")
              : t("you_win")
          : t("player_wins", { name: names[result.winner] });

    return (
        <div className="flex flex-col items-center gap-4 p-2 text-center">
            <span
                className={cn(
                    "flex h-16 w-16 items-center justify-center shadow-lg",
                    result.winner === "blue" ? "rounded-md bg-blue-600" : "rounded-full bg-neutral-900",
                    "ring-1 ring-white/25",
                )}
            >
                {result.winner === "blue" && single
                    ? <RiRobot2Fill aria-hidden className="size-8 text-white" />
                    : <RiUser3Fill aria-hidden className="size-8 text-white" />}
            </span>
            <h2 className="text-xl font-black">{message}</h2>

            <div className="grid w-full grid-cols-2 gap-2 text-sm">
                {(["black", "blue"] as Owner[]).map((owner) => (
                    <div
                        key={owner}
                        className={cn(
                            "flex flex-col rounded-lg border p-2",
                            result.winner === owner
                                ? "border-highlight bg-highlight/10"
                                : "border-border opacity-70",
                        )}
                    >
                        <span className="font-semibold">{names[owner]}</span>
                        <span className="text-2xl font-black tabular-nums">{result.scores[owner]}</span>
                    </div>
                ))}
            </div>

            <Button onClick={playAgain} type="button" className="w-full">
                {t("play_again")}
            </Button>
        </div>
    );
}
