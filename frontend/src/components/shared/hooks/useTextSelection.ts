"use client"
import { useCallback, useEffect, useRef, useState, type RefObject } from "react"

export type TextSelectionT = {
    /** The selected text, trimmed. */
    text: string
    /** A copy of the selected range: it keeps pointing at the text when the browser selection changes. */
    range: Range
}

type Options = {
    /** Only a selection inside this element counts. */
    container: RefObject<HTMLElement | null>
    /** Shorter selections (a stray click, a double space) are ignored. Default: 2. */
    minLength?: number
    /** While true the selection is kept as it is (a popover about it is open). */
    frozen?: boolean
    /** A selection inside an element that matches this selector is ignored (code, form fields). */
    ignore?: string
}

const DEFAULT_IGNORE = "pre, code, input, textarea, [contenteditable='true']"
/** Selection changes come in bursts (dragging, the handles on a phone): wait until they stop. */
const SETTLE_MS = 200

/**
 * The text the visitor has selected inside `container`, or null.
 * It is read after the selection settles and never while a mouse button is held,
 * so a popover does not follow the pointer while the text is still being selected.
 */
export function useTextSelection({ container, minLength = 2, frozen = false, ignore = DEFAULT_IGNORE }: Options) {
    const [selection, setSelection] = useState<TextSelectionT | null>(null)
    const frozenRef = useRef(frozen)
    const mouseDown = useRef(false)

    useEffect(() => { frozenRef.current = frozen }, [frozen])

    const read = useCallback(() => {
        if (frozenRef.current || mouseDown.current) return
        const root = container.current
        const native = window.getSelection()
        if (!root || !native || native.isCollapsed || native.rangeCount === 0) return setSelection(null)

        const range = native.getRangeAt(0)
        const text = native.toString().trim()
        const node = range.commonAncestorContainer
        const element = node instanceof Element ? node : node.parentElement
        if (text.length < minLength || !element || !root.contains(element) || element.closest(ignore)) return setSelection(null)

        setSelection({ text, range: range.cloneRange() })
    }, [container, minLength, ignore])

    useEffect(() => {
        let timer: number | undefined
        const schedule = () => {
            window.clearTimeout(timer)
            timer = window.setTimeout(read, SETTLE_MS)
        }
        const onMouseDown = (event: MouseEvent) => { if (event.button === 0) mouseDown.current = true }
        const onMouseUp = () => {
            if (!mouseDown.current) return
            mouseDown.current = false
            schedule()
        }
        document.addEventListener("selectionchange", schedule)
        document.addEventListener("mousedown", onMouseDown)
        document.addEventListener("mouseup", onMouseUp)
        return () => {
            window.clearTimeout(timer)
            document.removeEventListener("selectionchange", schedule)
            document.removeEventListener("mousedown", onMouseDown)
            document.removeEventListener("mouseup", onMouseUp)
        }
    }, [read])

    const clear = useCallback(() => setSelection(null), [])

    return { selection, clear }
}
