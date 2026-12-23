"use client"
import { useEffect, useState } from "react"

/** `value`, but only once it has stopped changing for `delay` ms (typing waits for a pause). */
export const useDebouncedValue = <T,>(value: T, delay: number): T => {
    const [debounced, setDebounced] = useState(value)
    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay)
        return () => clearTimeout(timer)
    }, [value, delay])
    return debounced
}
