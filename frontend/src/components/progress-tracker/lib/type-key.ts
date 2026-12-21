import type { TrackerTypeFilterT } from "@/shared/types";

/** "subject" (value of the API) -> "tracker_type_subject" (translation key of progress-tracker.json). */
export const trackerTypeKey = (type: TrackerTypeFilterT): string => `tracker_type_${type}`;
