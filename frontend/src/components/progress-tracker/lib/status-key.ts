import type { StatusFilterTypes } from "@/shared/types";

/** "Active" (value of the API) -> "status_active" (translation key of progress-tracker.json). */
export const trackerStatusKey = (status: StatusFilterTypes | string): string => `status_${status.toLowerCase()}`;
