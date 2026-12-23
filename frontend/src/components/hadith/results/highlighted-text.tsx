import { highlightParts } from "../lib/highlight"

/** A text with the words of the search marked (the text alone when there is no search). */
export function HighlightedText({ text, terms }: { text: string; terms: string[] }) {
    if (terms.length === 0) return text
    return highlightParts(text, terms).map((part, index) =>
        part.match
            ? <mark key={index} className="rounded-sm bg-highlight/25 px-px text-inherit">{part.text}</mark>
            : <span key={index}>{part.text}</span>,
    )
}
