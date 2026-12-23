/** Copies a text; false when the clipboard is not available (e.g. not on https). */
export async function copyText(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return false;
    }
}

/** Copies a PNG data URL to the clipboard as an image. False when the browser does not allow it. */
export async function copyPng(dataUrl: string): Promise<boolean> {
    try {
        if (typeof ClipboardItem === "undefined") return false;
        const blob = await (await fetch(dataUrl)).blob();
        await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
        return true;
    } catch {
        return false;
    }
}
