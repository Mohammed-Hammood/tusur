"use client";

import { useEffect, useState } from "react";

/** `value`, updated only after it has not changed for `delay` ms (search boxes, checks while typing). */
export function useDebouncedValue<T>(value: T, delay = 400): T {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);
    return debounced;
}
