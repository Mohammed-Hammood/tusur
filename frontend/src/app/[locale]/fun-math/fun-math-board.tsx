'use client';
import { cn } from "@/shared/lib";

export type CellType = "hole" | "ladder";
export type BoardMap = Record<number, CellType>;

interface Props {
    board: BoardMap;
    userPos: number;
    compPos: number;
    /** a short sparkle on the piece that just moved */
    animUser?: boolean;
    animComp?: boolean;
}

/** Rows of the 10 × 10 board: row 0 = boxes 91–100, row 9 = boxes 1–10. */
const ROWS: number[][] = Array.from({ length: 10 }, (_, r) =>
    Array.from({ length: 10 }, (_, c) => (9 - r) * 10 + (c + 1)),
);

/**
 * The race board. The frame and the empty boxes follow the site theme; the pieces (green: you, red: the computer),
 * the holes and the ladders keep their own colors, they are the game's identity.
 */
export function FunMathBoard({ board, userPos, compPos, animUser = false, animComp = false }: Props) {
    function boxClass(n: number): string {
        const isUser = n === userPos;
        const isComp = n === compPos;
        return cn(
            "relative flex aspect-square select-none items-center justify-center rounded text-xs font-bold transition-all duration-300",
            isUser && isComp ? "bg-purple-500"
                : isUser ? "bg-emerald-400 ring-2 ring-emerald-200"
                    : isComp ? "bg-red-400 ring-2 ring-red-200"
                        : board[n] === "hole" ? "bg-gray-900"
                            : board[n] === "ladder" ? "bg-amber-400"
                                : "bg-muted",
        );
    }

    function boxContent(n: number): JSX.Element {
        if (n === userPos && n === compPos) return <span className="text-[10px]">⚔️</span>;
        if (n === userPos) return <span>{animUser ? "✨" : "🟢"}</span>;
        if (n === compPos) return <span>{animComp ? "✨" : "🔴"}</span>;
        if (board[n] === "hole") return <span className="text-[10px]">🕳️</span>;
        if (board[n] === "ladder") return <span className="text-[10px]">🪜</span>;
        return <span className="text-[10px] text-muted-foreground">{n}</span>;
    }

    return (
        <div dir="ltr" className="w-full rounded-2xl border bg-card p-3 text-card-foreground shadow-xl">
            <div className="grid grid-rows-10 gap-[3px]">
                {ROWS.map((row, ri) => (
                    <div key={ri} className="grid grid-cols-10 gap-[3px]">
                        {row.map((n) => (
                            <div key={n} className={boxClass(n)}>{boxContent(n)}</div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
