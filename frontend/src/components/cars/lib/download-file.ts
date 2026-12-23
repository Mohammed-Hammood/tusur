/** Saves text as a file through the browser. Browser only: call it from an event handler. */
export function downloadTextFile(fileName: string, text: string, mime: string): void {
    const url = URL.createObjectURL(new Blob([text], { type: `${mime};charset=utf-8` }))
    const link = document.createElement("a")
    link.href = url
    link.download = fileName
    link.rel = "noopener"
    document.body.append(link)
    link.click()
    link.remove()
    // The download has started by the next task, so the address can be released.
    setTimeout(() => URL.revokeObjectURL(url), 0)
}
