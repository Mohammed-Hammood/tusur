'use client';
import { memo, useMemo, useRef } from "react";
import type { PointerEvent } from "react";
import { cn } from "@/shared/lib";
import { BOARD_SIZE, CELL_COUNT } from "../lib/snake-logic";
import type { Direction } from "../lib/snake-logic";

const CELLS = Array.from({ length: CELL_COUNT }, (_, i) => i);
/** a pointer move shorter than this (px) is a tap, not a swipe */
const SWIPE_MIN_PX = 24;

interface SnakeBoardProps {
    snake: number[];
    food: number | null;
    /** hide the apple once the game is over */
    showFood: boolean;
    label: string;
    onSwipe: (direction: Direction) => void;
}

function SnakeBoardBase({ snake, food, showFood, label, onSwipe }: SnakeBoardProps) {
    const snakeCells = useMemo(() => new Set(snake), [snake]);
    const head = snake[0];
    const start = useRef<{ x: number; y: number } | null>(null);

    function onPointerDown(e: PointerEvent<HTMLDivElement>) {
        start.current = { x: e.clientX, y: e.clientY };
    }

    function onPointerUp(e: PointerEvent<HTMLDivElement>) {
        if (!start.current) return;
        const dx = e.clientX - start.current.x;
        const dy = e.clientY - start.current.y;
        start.current = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN_PX) return;
        if (Math.abs(dx) > Math.abs(dy)) onSwipe(dx > 0 ? "right" : "left");
        else onSwipe(dy > 0 ? "down" : "up");
    }

    return (
        <div
            dir="ltr"
            role="group"
            aria-label={label}
            // touch-none: swiping on the board must not scroll the page
            className="grid aspect-square w-(--board) touch-none grid-cols-10 grid-rows-10 overflow-hidden rounded-2xl border-4 border-emerald-900/70 bg-emerald-50 text-[calc(var(--board)*0.062)] shadow-xl"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => (start.current = null)}
        >
            {CELLS.map((index) => {
                const checker = (Math.floor(index / BOARD_SIZE) + (index % BOARD_SIZE)) % 2 === 0;
                const isHead = index === head;
                const isBody = !isHead && snakeCells.has(index);
                return (
                    <div
                        key={index}
                        className={cn(
                            "flex items-center justify-center leading-none",
                            checker ? "bg-emerald-100" : "bg-emerald-50",
                        )}
                    >
                        {isHead && <span className="size-[88%] rounded-[42%] bg-red-500 shadow-md ring-2 ring-red-300" />}
                        {isBody && <span className="size-[84%] rounded-[32%] bg-blue-600 shadow-sm" />}
                        {index === food && showFood && !isHead && <span aria-hidden>🍎</span>}
                    </div>
                );
            })}
        </div>
    );
}

export const SnakeBoard = memo(SnakeBoardBase);
