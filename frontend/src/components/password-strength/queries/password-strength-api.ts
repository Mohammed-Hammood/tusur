import type { QueryCtx } from "@/shared/api/request";
import { PWNED_RANGE_URL } from "../constants";

/**
 * The hashes of known breached passwords that start with a 5-character SHA-1 prefix (`queryKey[1]`).
 * An external plain-text API (not our JSON backend), so the shared `request()` helper does not apply.
 */
export async function fetchPwnedRange({ queryKey, signal }: QueryCtx): Promise<string> {
    const res = await fetch(`${PWNED_RANGE_URL}/${queryKey[1]}`, { signal, headers: { "Add-Padding": "true" } });
    if (!res.ok) throw new Error(`pwned_range_${res.status}`);
    return res.text();
}
