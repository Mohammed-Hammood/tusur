"use client"
import { useLayoutEffect, useRef, useState, type PointerEvent } from "react"
import { cn } from "@/shared/lib/cn"

export type SpeedPointT = {
    /** Label of the point on the time axis and in the tooltip ("15 s", "12/05"). */
    label: string
    value: number
    /** Marks the point (a personal best) with a ring. */
    highlight?: boolean
}

type Props = {
    points: SpeedPointT[]
    /** Unit after the value in the tooltip and the last label ("WPM"). */
    unit: string
    /** Accessible name of the chart (also the caption of its table). */
    label: string
    /** Header of the first column of the hidden table. */
    pointHeader: string
    height?: number
    className?: string
}

const PAD = { top: 12, end: 36, bottom: 20, start: 28 }

/** 0 .. a round maximum, with 3 grid lines. */
const niceMax = (max: number): number => {
    const step = max <= 30 ? 10 : max <= 60 ? 20 : max <= 150 ? 50 : 100
    return Math.max(step, Math.ceil(max / step) * step)
}

/**
 * Line chart of one speed series in the primary color of the theme.
 * Hover (or touch) shows the value of the nearest point; a table of the points is there for screen readers.
 * The time axis always runs from left to right, also in Arabic and Persian.
 */
export function SpeedChart({ points, unit, label, pointHeader, height = 140, className }: Props) {
    const box = useRef<HTMLDivElement>(null)
    const [width, setWidth] = useState(0)
    const [active, setActive] = useState<number | null>(null)

    useLayoutEffect(() => {
        const element = box.current
        if (!element) return
        const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
        observer.observe(element)
        return () => observer.disconnect()
    }, [])

    const max = niceMax(Math.max(0, ...points.map((point) => point.value)))
    const innerWidth = Math.max(0, width - PAD.start - PAD.end)
    const innerHeight = height - PAD.top - PAD.bottom
    const x = (i: number) => PAD.start + (points.length > 1 ? (i / (points.length - 1)) * innerWidth : innerWidth / 2)
    const y = (value: number) => PAD.top + innerHeight - (value / max) * innerHeight
    const line = points.map((point, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(point.value).toFixed(1)}`).join(" ")
    const area = points.length > 1 ? `${line} L${x(points.length - 1)},${y(0)} L${x(0)},${y(0)} Z` : ""
    const grid = [0, max / 2, max]
    const last = points.length - 1

    const onMove = (event: PointerEvent<SVGSVGElement>) => {
        if (!points.length || innerWidth <= 0) return
        const left = event.clientX - event.currentTarget.getBoundingClientRect().left
        const ratio = (left - PAD.start) / innerWidth
        setActive(Math.min(last, Math.max(0, Math.round(ratio * last))))
    }

    const shown = active ?? null
    const tooltipLeft = shown !== null ? Math.min(Math.max(x(shown), 48), Math.max(48, width - 48)) : 0

    return (
        <div ref={box} dir="ltr" className={cn("relative w-full", className)}>
            {width > 0 && (
                <svg
                    width={width}
                    height={height}
                    role="img"
                    aria-label={label}
                    className="block touch-none overflow-visible"
                    onPointerMove={onMove}
                    onPointerDown={onMove}
                    onPointerLeave={() => setActive(null)}
                >
                    {grid.map((value) => (
                        <g key={value}>
                            <line x1={PAD.start} x2={width - PAD.end} y1={y(value)} y2={y(value)} className="stroke-border" strokeWidth={1} />
                            <text x={PAD.start - 6} y={y(value)} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-[10px] tabular-nums">{value}</text>
                        </g>
                    ))}
                    {points.length > 0 && (
                        <>
                            <text x={x(0)} y={height - 4} textAnchor="start" className="fill-muted-foreground text-[10px]">{points[0].label}</text>
                            {last > 0 && <text x={x(last)} y={height - 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{points[last].label}</text>}
                        </>
                    )}

                    {area && <path d={area} className="fill-primary/10" />}
                    <path d={line} fill="none" className="stroke-primary" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

                    {points.map((point, i) => point.highlight && (
                        <circle key={i} cx={x(i)} cy={y(point.value)} r={5} className="fill-primary stroke-card" strokeWidth={2} />
                    ))}

                    {/* the last value is labelled directly, the others on hover */}
                    {last >= 0 && (
                        <>
                            <circle cx={x(last)} cy={y(points[last].value)} r={4} className="fill-primary stroke-card" strokeWidth={2} />
                            <text x={x(last) + 8} y={y(points[last].value)} dy="0.32em" className="fill-foreground text-[11px] font-semibold tabular-nums">{points[last].value}</text>
                        </>
                    )}

                    {shown !== null && (
                        <>
                            <line x1={x(shown)} x2={x(shown)} y1={PAD.top} y2={y(0)} className="stroke-muted-foreground/50" strokeWidth={1} strokeDasharray="3 3" />
                            <circle cx={x(shown)} cy={y(points[shown].value)} r={5} className="fill-primary stroke-card" strokeWidth={2} />
                        </>
                    )}
                </svg>
            )}

            {shown !== null && (
                <div
                    className="pointer-events-none absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-md border border-solid border-border bg-popover px-2 py-1 text-xs text-popover-foreground shadow-md"
                    style={{ left: tooltipLeft }}
                    aria-hidden
                >
                    <span className="text-muted-foreground">{points[shown].label}</span>{" "}
                    <span className="font-semibold tabular-nums">{points[shown].value} {unit}</span>
                </div>
            )}

            <table className="sr-only">
                <caption>{label}</caption>
                <thead><tr><th scope="col">{pointHeader}</th><th scope="col">{unit}</th></tr></thead>
                <tbody>
                    {points.map((point, i) => <tr key={i}><td>{point.label}</td><td>{point.value}</td></tr>)}
                </tbody>
            </table>
        </div>
    )
}
