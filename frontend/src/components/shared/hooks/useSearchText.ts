"use client"
import { useState } from "react"

/**
 * Text of the search box of a filter card (the mini-apps). Typing only changes the box: the search is applied
 * by the form (Search button or Enter), never while typing.
 * - `query` is the applied search (from the filters);
 * - when `query` changes from outside (Reset, a removed chip, the address), the box follows it -
 *   during render, as React recommends for state that depends on a prop (no effect, no extra render pass).
 */
export function useSearchText(query: string) {
    const [text, setText] = useState(query)
    const [synced, setSynced] = useState(query)
    if (query !== synced) {
        setSynced(query)
        if (text.trim() !== query) setText(query)
    }
    return [text, setText] as const
}
