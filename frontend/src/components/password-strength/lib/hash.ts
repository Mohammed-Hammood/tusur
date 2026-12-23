/** SHA-1 of a text as upper-case hex (the format of the Pwned Passwords API). */
export async function sha1Hex(text: string): Promise<string> {
    const buffer = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

/** Parses a Pwned Passwords range response ("SUFFIX:COUNT" lines) and returns the count of a hash suffix. */
export function parsePwnedCount(body: string, suffix: string): number {
    for (const line of body.split("\n")) {
        const [hashSuffix, count] = line.trim().split(":");
        if (hashSuffix === suffix) return Number(count) || 0;
    }
    return 0;
}
