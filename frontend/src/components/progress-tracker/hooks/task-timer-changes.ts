import type { TaskTypes } from "@/shared/types"
import { getTaskElapsed } from "./useTaskTimer"

/**
 * The task after its Start / Stop button: a stopped timer keeps its time, a started one counts on from it.
 * Statuses never change by themselves: the user sets them in the task form.
 * Shared by the tracker page and the pinned (floating) timer, so both behave the same.
 */
export const getToggledTask = (task: TaskTypes): TaskTypes =>
    task.enabled
        ? { ...task, enabled: false, milliseconds: getTaskElapsed(task), end: new Date().toUTCString() }
        : { ...task, start: new Date(Date.now() - task.milliseconds).toUTCString(), enabled: true }

/** The task after "Reset time". */
export const getResetTask = (task: TaskTypes): TaskTypes => ({
    ...task,
    milliseconds: 0,
    enabled: false,
    active: true,
    start: "",
})
