"use client"
import { useEffect, useRef, useState } from "react"

/** A copy button: its label key is `idle`, then "copied" / "copy_failed" for a moment. */
export function useCopyStatus<T extends string>(idle: T) {
    const [status, setStatus] = useState<T | "copied" | "copy_failed">(idle)
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
    useEffect(() => () => clearTimeout(timer.current), [])

    const run = async (copy: () => Promise<boolean>) => {
        setStatus((await copy()) ? "copied" : "copy_failed")
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setStatus(idle), 1500)
    }

    return { status, run }
}
