"use client";
import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";

/** Every trackers list query (any filters) has a key with "/trackers?..." (new API). */
const TRACKERS_LIST = /\/trackers(\?|$)/;

/** Returns a function that marks all cached trackers lists as stale, so every mounted list reloads. */
export function useInvalidateTrackers(): () => Promise<void> {
    const queryClient = useQueryClient();

    return useCallback(
        () =>
            queryClient.invalidateQueries({
                predicate: ({ queryKey }) =>
                    typeof queryKey[0] === "string" && TRACKERS_LIST.test(queryKey[0]),
            }),
        [queryClient]
    );
}
