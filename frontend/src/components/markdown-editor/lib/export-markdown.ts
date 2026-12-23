/** A file name from the title of a document ("My notes" → "my-notes.md"). */
export const markdownFileName = (title: string): string =>
    `${title.trim().toLowerCase().replace(/[\\/:*?"<>|\s]+/g, "-").replace(/^-+|-+$/g, "") || "document"}.md`

/** Saves the text as a .md file on the device. */
export function downloadMarkdown(title: string, content: string): void {
    const url = URL.createObjectURL(new Blob([content], { type: "text/markdown;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = markdownFileName(title)
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * Copies the rendered preview: as HTML (pasted with its formatting into e-mails and editors) and as plain text.
 * Answers false when the browser refused.
 */
export async function copyHtml(element: HTMLElement): Promise<boolean> {
    // the copy buttons of the code blocks are not part of the document
    const clone = element.cloneNode(true) as HTMLElement
    clone.querySelectorAll("button").forEach((button) => button.remove())
    const html = clone.innerHTML
    try {
        if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
            await navigator.clipboard.write([new ClipboardItem({
                "text/html": new Blob([html], { type: "text/html" }),
                "text/plain": new Blob([clone.innerText || element.innerText], { type: "text/plain" }),
            })])
        } else {
            await navigator.clipboard.writeText(html)
        }
        return true
    } catch {
        return false
    }
}
