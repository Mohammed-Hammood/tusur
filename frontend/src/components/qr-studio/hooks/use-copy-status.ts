"use client";

import { useEffect, useRef, useState } from "react";

/** "Copied" for two seconds after a copy that worked. */
export function useCopyStatus() {
    const [copied, setCopied] = useState<string | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => () => clearTimeout(timer.current), []);

    /** Runs the copy; `key` says which button shows "Copied". */
    const run = async (key: string, copy: () => Promise<boolean>) => {
        if (!(await copy())) return;
        setCopied(key);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(null), 2000);
    };

    return { copied, run };
}

