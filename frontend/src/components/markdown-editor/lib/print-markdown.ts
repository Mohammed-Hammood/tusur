/**
 * Prints the preview alone ("Export PDF": the browser's print dialog can save it as a PDF).
 * The preview is copied into a hidden frame with the page's styles, so the header, the side cards and the
 * editor of the site are not printed and nothing on the page has to know about printing.
 */
export function printMarkdown(preview: HTMLElement, title: string): void {
    const frame = document.createElement("iframe")
    frame.setAttribute("aria-hidden", "true")
    // off screen but with a real size: some browsers lay out (and print) a 0-size frame as empty
    frame.style.cssText = "position:fixed;left:-10000px;top:0;width:800px;height:600px;border:0"
    document.body.appendChild(frame)

    const doc = frame.contentDocument
    const win = frame.contentWindow
    if (!doc || !win) {
        frame.remove()
        return
    }

    const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
        .map((node) => node.outerHTML)
        .join("")
    doc.open()
    doc.write(`<!DOCTYPE html><html lang="${document.documentElement.lang}"><head><meta charset="utf-8"><title></title>${styles}</head><body style="margin:0;padding:16px;background:#fff;color:#000"></body></html>`)
    doc.close()
    doc.title = title
    doc.body.dir = document.documentElement.dir
    doc.body.appendChild(doc.importNode(preview, true))

    const cleanUp = () => setTimeout(() => frame.remove(), 0)
    win.addEventListener("afterprint", cleanUp, { once: true })
    // the stylesheets need a moment to load in the frame
    const print = () => {
        win.focus()
        win.print()
    }
    if (doc.readyState === "complete") setTimeout(print, 300)
    else win.addEventListener("load", () => setTimeout(print, 100), { once: true })
    // some browsers never fire "afterprint": the frame is removed anyway
    setTimeout(() => frame.isConnected && frame.remove(), 60_000)
}
