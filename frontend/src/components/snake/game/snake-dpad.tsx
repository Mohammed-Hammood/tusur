'use client';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib";
import type { Direction } from "../lib/snake-logic";

interface Key {
    direction: Direction;
    icon: LucideIcon;
    /** position inside the 3x3 grid */
    position: string;
}

const KEYS: Key[] = [
    { direction: "up", icon: ArrowUp, position: "col-start-2 row-start-1" },
    { direction: "left", icon: ArrowLeft, position: "col-start-1 row-start-2" },
    { direction: "right", icon: ArrowRight, position: "col-start-3 row-start-2" },
    { direction: "down", icon: ArrowDown, position: "col-start-2 row-start-3" },
];

interface SnakeDPadProps {
    onSteer: (direction: Direction) => void;
    getLabel: (direction: Direction) => string;
}

/** On-screen arrows for touch screens. */
export function SnakeDPad({ onSteer, getLabel }: SnakeDPadProps) {
    return (
        <div dir="ltr" className="grid w-44 grid-cols-3 grid-rows-3 gap-2">
            {KEYS.map(({ direction, icon: Icon, position }) => (
                <Button
                    key={direction}
                    type="button"
                    size="icon"
                    aria-label={getLabel(direction)}
                    onClick={() => onSteer(direction)}
                    className={cn(
                        "h-12 w-full touch-manipulation rounded-xl bg-blue-600 text-white shadow-md hover:bg-blue-500 active:scale-95 active:bg-blue-800",
                        position,
                    )}
                >
                    <Icon className="size-6" aria-hidden />
                </Button>
            ))}
        </div>
    );
}
