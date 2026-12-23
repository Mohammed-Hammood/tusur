"use client";
import { useTranslation } from "react-i18next";
import { RiLockFill } from "react-icons/ri";
import { cn } from "@/shared/lib";
import type { Owner, Piece } from "@/components/3x/types";
import { CELLS, pieceAt } from "../lib";

interface Props {
    pieces: Piece[];
    selectedId: number | null;
    turn: Owner;
    /** Cells that make up the winning line (highlighted). */
    winningLine: number[] | null;
    /** Can the current player interact with the board right now? */
    interactive: boolean;
    onCellClick: (cell: number) => void;
}

/**
 * The two kinds of pieces keep their own colors in every theme (they are the game's identity);
 * the thin ring keeps the black piece visible on dark themes.
 */
export const pieceShape = (owner: Owner) =>
    owner === "black" ? "rounded-full bg-neutral-900 ring-1 ring-white/25" : "rounded-md bg-blue-600 ring-1 ring-white/25";

export function Game3XBoard({ pieces, selectedId, turn, winningLine, interactive, onCellClick }: Props) {
    const { t } = useTranslation("3x");
    const selected = pieces.find((p) => p.id === selectedId);

    return (
        <div
            dir="ltr"
            role="group"
            aria-label={t("board")}
            className="grid aspect-square w-full max-w-[520px] grid-cols-3 gap-2 rounded-2xl border bg-muted p-2 text-foreground shadow-xs sm:gap-3 sm:p-3"
        >
            {CELLS.map((cell) => {
                const piece = pieceAt(pieces, cell);
                const isOwnPiece = !!piece && piece.owner === turn;
                const isSelected = !!piece && piece.id === selectedId;
                const isWinning = !!winningLine?.includes(cell);
                const isTarget = interactive && !!selected && !piece;
                const clickable = interactive && (isOwnPiece || isTarget);
                const row = Math.ceil(cell / 3);
                const col = ((cell - 1) % 3) + 1;

                const label = [
                    t("cell_label", { row, col }),
                    piece
                        ? [t(piece.owner === "black" ? "piece_black" : "piece_blue"),
                           !piece.moved && t("piece_locked"),
                           isSelected && t("piece_selected")].filter(Boolean).join(", ")
                        : t("empty_cell"),
                ].join(" - ");

                return (
                    <button
                        key={cell}
                        type="button"
                        aria-label={label}
                        aria-pressed={isOwnPiece ? isSelected : undefined}
                        disabled={!clickable}
                        onClick={() => onCellClick(cell)}
                        className={cn(
                            "group relative flex h-full w-full min-w-0 items-center justify-center rounded-xl border bg-card p-[12%] transition-all duration-150 text-card-foreground",
                            "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                            "border-border disabled:cursor-default",
                            // the theme's main color marks where the selected piece can go and the winning line
                            isTarget && "cursor-pointer border-highlight bg-highlight/10 hover:bg-highlight/20",
                            isOwnPiece && interactive && "cursor-pointer hover:border-foreground/40",
                            isWinning && "border-highlight bg-highlight/15 ring-4 ring-highlight/50",
                        )}
                    >
                        {piece ? (
                            <span
                                className={cn(
                                    "flex h-full w-full items-center justify-center shadow-md transition-transform duration-150",
                                    pieceShape(piece.owner),
                                    isSelected && "scale-90 animate-pulse ring-4 ring-highlight ring-offset-2 ring-offset-card",
                                    !isOwnPiece && "opacity-95",
                                )}
                            >
                                {!piece.moved && <RiLockFill aria-hidden className="size-1/3 text-white" />}
                            </span>
                        ) : (
                            // Ghost preview of the selected piece on hover
                            isTarget && selected && (
                                <span className={cn("h-full w-full opacity-0 transition-opacity group-hover:opacity-25", pieceShape(selected.owner))} />
                            )
                        )}
                    </button>
                );
            })}
        </div>
    );
}
