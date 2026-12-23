"use client";
import { useState } from "react";

/**
 * The last non-empty `value`, while the modal is open.
 *
 * A page often clears what a modal works on right when the action succeeds (`setTracker(null)`, `setActiveTask(null)`),
 * but the modal still plays its closing animation. Without this the modal would lose its content (or unmount)
 * in the middle of that animation. Once `open` is false the memory is dropped, so a modal never shows an old value.
 */
export function useRetainedValue<T>(value: T | null | undefined, open: boolean): T | undefined {
    const [retained, setRetained] = useState<T | undefined>(value ?? undefined);

    // Adjusting state while rendering (instead of in an effect) avoids a frame with stale content.
    if (open && value != null && value !== retained) setRetained(value);
    if (!open && retained !== undefined) setRetained(undefined);

    return open ? (value ?? retained) : undefined;
}
