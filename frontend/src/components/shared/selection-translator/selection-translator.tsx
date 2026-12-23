"use client"
import { useMemo, useRef, useState, type ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { RiTranslate2 } from "react-icons/ri"
import { Button, Popover, PopoverAnchor, PopoverContent, Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/shared/shadcn-ui"
import { useMediaQuery } from "@/components/shared/hooks/useMediaQuery"
import { useTextSelection } from "@/components/shared/hooks/useTextSelection"
import type { ContentLanguageT } from "@/components/shared/language-select"
import type { TranslatorT } from "@/shared/types"
import { SelectionTranslationPanel } from "./selection-translation-panel"

type Props = {
    children: ReactNode
    /** Language code of the text inside (the article's language). */
    from: string
    /** Language code to translate the selection to. */
    to: string
    provider: TranslatorT
    /** Adds a language select to the translation, so the visitor can change the target there (save it in the settings). */
    onTargetChange?: (language: ContentLanguageT) => void
}

/** The edge of the selection the popover points at: its first line on desktop, its last line on a phone (the system menu is above). */
const edgeRect = (range: Range, last: boolean): DOMRect => {
    const rects = range.getClientRects()
    return (last ? rects[rects.length - 1] : rects[0]) ?? range.getBoundingClientRect()
}

/**
 * Translates the text the visitor selects inside `children`: a small "Translate" button appears by the selection
 * and, only when it is pressed, the selection is translated (a request per selection would waste the translators' quotas).
 * On a phone the translation opens in a bottom sheet, because the system selection menu sits where a popover would.
 * Code blocks are ignored. Wrap any text: articles, books, posts...
 */
export function SelectionTranslator({ children, from, to, provider, onTargetChange }: Props) {
    const { t } = useTranslation("common")
    const rootRef = useRef<HTMLDivElement>(null)
    const [expanded, setExpanded] = useState(false)
    const isPhone = useMediaQuery("(max-width: 639px)")
    // while the translation is open the selection is kept, even if the browser clears it
    const { selection, clear } = useTextSelection({ container: rootRef, frozen: expanded })

    const close = () => {
        setExpanded(false)
        clear()
    }

    const anchor = useMemo(
        () => selection && { current: { getBoundingClientRect: () => edgeRect(selection.range, isPhone) } },
        [selection, isPhone],
    )
    const panel = selection && (
        <SelectionTranslationPanel text={selection.text} from={from} to={to} provider={provider} onTargetChange={onTargetChange} />
    )

    return (
        // no box of its own: the layout of the text inside does not change
        <div ref={rootRef} className="contents">
            {children}

            <Popover open={!!selection && !(expanded && isPhone)} onOpenChange={(open) => { if (!open) close() }}>
                {anchor && <PopoverAnchor virtualRef={anchor} />}
                <PopoverContent
                    side={isPhone ? "bottom" : "top"}
                    sideOffset={isPhone ? 28 : 8}
                    collisionPadding={8}
                    // keep the focus (and the selection) in the text
                    onOpenAutoFocus={(event) => event.preventDefault()}
                    className={expanded ? "w-80 max-w-[calc(100vw-16px)] p-3" : "w-auto p-1"}
                >
                    {expanded ? panel : (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="gap-1.5"
                            // pressing a button would clear the selection before the click
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => setExpanded(true)}
                        >
                            <RiTranslate2 aria-hidden /> {t("selection_translate")}
                        </Button>
                    )}
                </PopoverContent>
            </Popover>

            {isPhone && (
                <Sheet open={expanded && !!selection} onOpenChange={(open) => { if (!open) close() }}>
                    <SheetContent side="bottom" closeLabel={t("selection_close")} className="gap-2 p-4 pt-3" aria-describedby={undefined}>
                        <SheetHeader className="p-0">
                            <SheetTitle className="text-base">{t("selection_translate")}</SheetTitle>
                        </SheetHeader>
                        {panel}
                    </SheetContent>
                </Sheet>
            )}
        </div>
    )
}
