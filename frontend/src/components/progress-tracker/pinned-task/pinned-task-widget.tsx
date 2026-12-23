"use client"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ChevronDown, ChevronUp, GripVertical, X } from "lucide-react"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { useSavedData } from "@/components/shared/hooks"
import { Button } from "@/components/shared/shadcn-ui"
import { AppRoutes } from "@/shared/routes"
import { cn, getTime } from "@/shared/lib"
import type { TaskTypes } from "@/shared/types"
import { ActiveTaskCard } from "../active-task"
import { ResetTimerModal } from "../modals"
import { resetTask, startTask, stopTask } from "../actions"
import { getResetTask, getToggledTask, useInvalidateTrackers, useTaskTimer } from "../hooks"
import { type FloatingPositionT, usePinnedTaskStore } from "../store"

/** Space kept between the floating timer and the edges of the window. */
const MARGIN = 8

const clampToWindow = ({ x, y }: FloatingPositionT, el: HTMLElement | null): FloatingPositionT => {
    const width = el?.offsetWidth ?? 0
    const height = el?.offsetHeight ?? 0
    return {
        x: Math.min(Math.max(MARGIN, x), Math.max(MARGIN, window.innerWidth - width - MARGIN)),
        y: Math.min(Math.max(MARGIN, y), Math.max(MARGIN, window.innerHeight - height - MARGIN)),
    }
}

/**
 * The pinned task timer, mounted once in the root layout (see PinnedTaskHost) so it stays on screen on
 * every page. It is the active task card of the tracker page, with the same Start / Stop / Reset, inside a
 * box that can be dragged, collapsed and expanded. Only one task is pinned at a time.
 */
export function PinnedTaskWidget() {
    const { t, i18n } = useTranslation()
    const hydrated = useSavedData(usePinnedTaskStore)
    const { isAuthenticated, token, profile } = useAuth()
    const handleError = useApiErrorHandler()
    const queryClient = useQueryClient()
    const invalidateTrackers = useInvalidateTrackers()

    const pinned = usePinnedTaskStore((state) => state.pinned)
    const collapsed = usePinnedTaskStore((state) => state.collapsed)
    const position = usePinnedTaskStore((state) => state.position)
    const { syncTask, unpin, setCollapsed, setPosition } = usePinnedTaskStore.getState()

    const [resetTimerModal, setResetTimerModal] = useState(false)
    const boxRef = useRef<HTMLDivElement>(null)
    // While dragging, the box follows the pointer here; the store keeps where it was dropped.
    const [dragPosition, setDragPosition] = useState<FloatingPositionT | null>(null)
    const dragOffset = useRef<FloatingPositionT | null>(null)

    const trackerId = pinned?.trackerId

    // After a change the server's version is loaded again: the tracker page (if open) and the trackers lists.
    const { mutate: runTask } = useMutation({
        mutationKey: ["tasks", "update", "pinned"],
        mutationFn: (call: () => Promise<unknown>) => call(),
        retry: 0,
        onSettled: () => {
            void invalidateTrackers()
            void queryClient.invalidateQueries({
                predicate: ({ queryKey }) =>
                    typeof queryKey[0] === "string" && queryKey[0].includes(`/trackers/${trackerId}/tasks`),
            })
        },
        onError: (error, _call, context) => {
            handleError(error)
            // the timer shows what it showed before the refused change
            const previous = (context as { previous?: TaskTypes } | undefined)?.previous
            if (previous) syncTask(previous)
        },
        onMutate: () => ({ previous: usePinnedTaskStore.getState().pinned?.task }),
    })

    // A smaller window keeps the box inside it.
    useEffect(() => {
        if (!position) return
        const onResize = () => setPosition(clampToWindow(usePinnedTaskStore.getState().position ?? position, boxRef.current))
        window.addEventListener("resize", onResize)
        return () => window.removeEventListener("resize", onResize)
    }, [position, setPosition])

    const task = pinned?.task
    const milliseconds = useTaskTimer(task)
    const time = getTime(milliseconds)
    const visible = hydrated && !!task && isAuthenticated && profile?.id === pinned?.userId

    // The browser tab shows the pinned timer (collapsed or not), as the tracker page does.
    const enabled = !!task?.enabled
    useEffect(() => {
        if (!visible) return
        document.title = enabled
            ? `${time.allHours} : ${time.minutes} : ${time.seconds} - ${t("stopwatch")}`
            : t("stopwatch")
    }, [visible, enabled, time.allHours, time.minutes, time.seconds, t])

    if (!visible || !pinned || !task) return null

    const handleEnabledTask = (): void => {
        const state = usePinnedTaskStore.getState().pinned
        const current = state?.task
        if (!current) return
        // a completed or closed tracker: its timer is not started (a running one can still be stopped)
        if (!current.enabled && !state.trackerActive) return
        syncTask(getToggledTask(current))
        runTask(() => (current.enabled ? stopTask(current.id, token) : startTask(current.id, token)))
    }

    const resetTimer = (): void => {
        const current = usePinnedTaskStore.getState().pinned?.task
        if (!current) return
        syncTask(getResetTask(current))
        runTask(() => resetTask(current, token))
    }

    const onPointerDown = (event: React.PointerEvent<HTMLDivElement>): void => {
        if (event.button !== 0 || !boxRef.current) return
        // the buttons of the bar stay clickable
        if ((event.target as HTMLElement).closest("button, a")) return
        const rect = boxRef.current.getBoundingClientRect()
        dragOffset.current = { x: event.clientX - rect.left, y: event.clientY - rect.top }
        setDragPosition({ x: rect.left, y: rect.top })
        event.currentTarget.setPointerCapture(event.pointerId)
    }
    const onPointerMove = (event: React.PointerEvent<HTMLDivElement>): void => {
        if (!dragOffset.current) return
        setDragPosition(clampToWindow(
            { x: event.clientX - dragOffset.current.x, y: event.clientY - dragOffset.current.y },
            boxRef.current
        ))
    }
    const onPointerUp = (event: React.PointerEvent<HTMLDivElement>): void => {
        if (!dragOffset.current) return
        dragOffset.current = null
        if (dragPosition) setPosition(dragPosition)
        setDragPosition(null)
        event.currentTarget.releasePointerCapture(event.pointerId)
    }

    const startDisabled = !task.enabled && !pinned.trackerActive
    const shown = dragPosition ?? position
    const { allHours, minutes, seconds } = time
    const trackerHref = AppRoutes.tracker({ tracker_id: pinned.trackerId })

    return (
        <>
            <div
                ref={boxRef}
                role="region"
                aria-label={t("pinned_timer")}
                dir={i18n.dir(i18n.language)}
                // Above the page, under the Quran player (z-900) bar and the modals.
                className={cn(
                    "fixed z-850 flex flex-col overflow-hidden rounded-lg border bg-background shadow-lg",
                    collapsed ? "w-auto max-w-[calc(100vw-16px)]" : "w-[380px] max-w-[calc(100vw-16px)]",
                    !shown && "bottom-48 inset-e-4"
                )}
                style={shown ? { left: shown.x, top: shown.y } : undefined}
            >
                {/* The bar: drag it to move the timer. */}
                <div
                    className={cn("flex touch-none select-none items-center gap-1 bg-muted/60 px-1 py-1", dragPosition ? "cursor-grabbing" : "cursor-grab")}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={onPointerUp}
                >
                    <GripVertical className="size-4 shrink-0 text-muted-foreground" aria-hidden />

                    {collapsed ? (
                        <>
                            <span className="max-w-[140px] truncate text-sm font-medium" title={task.title}>{task.title}</span>
                            <span className="px-1 font-mono text-sm [direction:ltr]">
                                {allHours}:{minutes}:{seconds}
                            </span>
                            <Button size="sm" className="h-6 px-2 text-xs" onClick={handleEnabledTask} disabled={startDisabled}>
                                {task.enabled ? t("stop") : t("start")}
                            </Button>
                        </>
                    ) : (
                        <Link
                            href={trackerHref}
                            className="min-w-0 flex-1 truncate px-1 text-sm text-muted-foreground hover:underline"
                            title={pinned.trackerTitle}
                        >
                            {pinned.trackerTitle}
                        </Link>
                    )}

                    <Button
                        size="icon"
                        variant="ghost"
                        className="ms-auto size-7 shrink-0"
                        onClick={() => setCollapsed(!collapsed)}
                        title={collapsed ? t("expand") : t("collapse")}
                        aria-label={collapsed ? t("expand") : t("collapse")}
                        aria-expanded={!collapsed}
                    >
                        {collapsed ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                    </Button>
                    <Button
                        size="icon"
                        variant="ghost"
                        className="size-7 shrink-0"
                        onClick={unpin}
                        title={t("unpin_timer")}
                        aria-label={t("unpin_timer")}
                    >
                        <X className="size-4" />
                    </Button>
                </div>

                {!collapsed && (
                    <ActiveTaskCard
                        activeTask={task}
                        handleEnabledTask={handleEnabledTask}
                        setResetTimerModal={setResetTimerModal}
                        updateTitle={false}
                        startDisabled={!pinned.trackerActive}
                        className="rounded-none border-0 shadow-none"
                    />
                )}
            </div>

            <ResetTimerModal
                open={resetTimerModal}
                onClose={() => setResetTimerModal(false)}
                reset={resetTimer}
            />
        </>
    )
}
