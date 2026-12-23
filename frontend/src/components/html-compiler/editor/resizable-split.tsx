"use client"
import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react"
import { cn } from "@/shared/lib";

/** Thickness of the divider in px (the panes share the rest of the space). */
const HANDLE_SIZE = 12
const KEYBOARD_STEP = 2
const KEYBOARD_BIG_STEP = 10

type Props = {
    /** "horizontal": the panes are side by side. "vertical": the first pane is above the second one. */
    direction: "horizontal" | "vertical"
    /** Size of the first pane in percent of the space the two panes share. */
    ratio: number
    minRatio: number
    maxRatio: number
    /** Called while the divider moves. */
    onRatioChange: (ratio: number) => void
    /** Called once when the divider is let go (or a key is pressed): the place to save the size. */
    onRatioCommit: (ratio: number) => void
    /** Called on double click. */
    onReset: () => void
    first: ReactNode
    second: ReactNode
    /** Name of the divider for screen readers. */
    label: string
    /** Tooltip of the divider. */
    hint?: string
    className?: string
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * Two panes with a divider between them. Press on the divider and drag (mouse, touch or pen),
 * or focus it and use the arrow keys / Home / End. Double click puts it back to the default.
 * It follows the "window splitter" pattern, so it works with a keyboard and screen readers too.
 */
export function ResizableSplit({
    direction, ratio, minRatio, maxRatio, onRatioChange, onRatioCommit, onReset, first, second, label, hint, className,
}: Props) {
    const containerRef = useRef<HTMLDivElement>(null)
    const latest = useRef(ratio)
    latest.current = ratio
    const [dragging, setDragging] = useState(false)
    // the ref is read by the handlers (state would be one render late, e.g. when the pointer capture is released)
    const draggingRef = useRef(false)
    const horizontal = direction === "horizontal"

    const ratioAt = (event: PointerEvent<HTMLDivElement>): number => {
        const rect = containerRef.current?.getBoundingClientRect()
        if (!rect) return latest.current
        const size = (horizontal ? rect.width : rect.height) - HANDLE_SIZE
        if (size <= 0) return latest.current
        const position = (horizontal ? event.clientX - rect.left : event.clientY - rect.top) - HANDLE_SIZE / 2
        return clamp((position / size) * 100, minRatio, maxRatio)
    }

    const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
        if (event.pointerType === "mouse" && event.button !== 0) return
        event.preventDefault()
        event.currentTarget.setPointerCapture(event.pointerId)
        draggingRef.current = true
        setDragging(true)
    }
    const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (!draggingRef.current) return
        onRatioChange(ratioAt(event))
    }
    const endDrag = (event: PointerEvent<HTMLDivElement>) => {
        if (!draggingRef.current) return
        draggingRef.current = false
        setDragging(false)
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
        onRatioCommit(latest.current)
    }

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const step = event.shiftKey ? KEYBOARD_BIG_STEP : KEYBOARD_STEP
        const less = horizontal ? "ArrowLeft" : "ArrowUp"
        const more = horizontal ? "ArrowRight" : "ArrowDown"
        let next: number
        if (event.key === less) next = ratio - step
        else if (event.key === more) next = ratio + step
        else if (event.key === "Home") next = minRatio
        else if (event.key === "End") next = maxRatio
        else if (event.key === "Enter") return onReset()
        else return
        event.preventDefault()
        onRatioCommit(clamp(next, minRatio, maxRatio))
    }

    return (
        <div
            ref={containerRef}
            // the x/y maths of the drag needs one writing direction, whatever the language of the page is
            dir="ltr"
            className={cn("flex min-h-0 w-full", horizontal ? "flex-row" : "flex-col", dragging && "select-none", className)}
        >
            <div
                className={cn("min-h-0 min-w-0 overflow-hidden", dragging && "pointer-events-none")}
                style={{ flexGrow: ratio, flexShrink: 1, flexBasis: 0 }}
            >
                {first}
            </div>

            <div
                role="separator"
                aria-label={label}
                aria-orientation={horizontal ? "vertical" : "horizontal"}
                aria-valuemin={minRatio}
                aria-valuemax={maxRatio}
                aria-valuenow={Math.round(ratio)}
                title={hint}
                tabIndex={0}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onLostPointerCapture={endDrag}
                onDoubleClick={onReset}
                onKeyDown={onKeyDown}
                style={horizontal ? { width: HANDLE_SIZE } : { height: HANDLE_SIZE }}
                className={cn(
                    "group flex flex-none touch-none items-center justify-center rounded-sm outline-hidden transition-colors",
                    "hover:bg-accent focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
                    horizontal ? "cursor-col-resize" : "cursor-row-resize",
                    dragging && "bg-accent",
                )}
            >
                <span
                    aria-hidden
                    className={cn(
                        "rounded-full bg-border transition-colors group-hover:bg-primary group-focus-visible:bg-primary",
                        horizontal ? "h-10 w-1" : "h-1 w-10",
                        dragging && "bg-primary",
                    )}
                />
            </div>

            <div
                className={cn("min-h-0 min-w-0 overflow-hidden", dragging && "pointer-events-none")}
                style={{ flexGrow: 100 - ratio, flexShrink: 1, flexBasis: 0 }}
            >
                {second}
            </div>
        </div>
    )
}
