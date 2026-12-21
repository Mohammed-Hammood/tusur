import type { TrackerTypeT } from "@/shared/types";

/** The types of a tracker, in the order of the select. */
export const TRACKER_TYPES: TrackerTypeT[] = ["subject", "goal", "language", "skill", "work", "project", "habit", "course"];

export const DEFAULT_TRACKER_TYPE: TrackerTypeT = "goal";
