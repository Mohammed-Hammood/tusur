"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDebouncedValue } from "@/components/shared/hooks/useDebouncedValue";
import { BREACH_DEBOUNCE_MS } from "../constants";
import { parsePwnedCount, sha1Hex } from "../lib/hash";
import type { BreachStatus } from "../types";
import { fetchPwnedRange } from "./password-strength-api";

/** Is the password in a known data breach? k-anonymity: only the first 5 hash characters leave the browser. */
export function useBreachCheck(password: string, enabled: boolean): { status: BreachStatus; count: number } {
    const debounced = useDebouncedValue(password, BREACH_DEBOUNCE_MS);
    const [result, setResult] = useState({ source: "", hash: "" });

    useEffect(() => {
        if (!enabled || !debounced) return;
        let cancelled = false;
        sha1Hex(debounced).then((hash) => {
            if (!cancelled) setResult({ source: debounced, hash });
        });
        return () => {
            cancelled = true;
        };
    }, [debounced, enabled]);

    const hash = enabled && result.source === debounced ? result.hash : "";
    const prefix = hash.slice(0, 5);
    const query = useQuery({
        queryKey: ["pwned-range", prefix],
        queryFn: fetchPwnedRange,
        enabled: prefix.length === 5,
        staleTime: Infinity,
        retry: 1,
    });

    if (!enabled || !password) return { status: "idle", count: 0 };
    if (query.isError) return { status: "error", count: 0 };
    if (password !== debounced || !hash || query.data === undefined) return { status: "loading", count: 0 };
    const count = parsePwnedCount(query.data, hash.slice(5));
    return { status: count > 0 ? "found" : "clean", count };
}
