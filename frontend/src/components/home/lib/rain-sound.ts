/**
 * The rain sound of the home page: a 20 s recording of light rain that loops without a seam
 * (its end is crossfaded into its start). It is played through the Web Audio API, because an
 * `<audio loop>` element leaves a short gap at every repeat.
 *
 * Source: "Light Rain Distant Thunder July 5th 2016" on Wikimedia Commons, CC0 (public domain);
 * a part without thunder, trimmed, made into a loop and encoded as Opus/WebM (~105 KB) and MP3 (~115 KB).
 */

/** Opus is smaller and sounds better; MP3 is for browsers that cannot decode Opus. */
const RAIN_FILES = { opus: "/sounds/rain.webm", mp3: "/sounds/rain.mp3" } as const
/** Loudness of the rain when it plays (0–1). */
const RAIN_VOLUME = 0.6
/** Fade in / fade out, in seconds. */
export const RAIN_FADE_S = 2

export type Rain = {
    context: AudioContext
    master: GainNode
}

function rainFile(): string {
    const canOpus = new Audio().canPlayType('audio/webm; codecs="opus"') !== ""
    return canOpus ? RAIN_FILES.opus : RAIN_FILES.mp3
}

/**
 * Downloads the loop (only the first time the rain is turned on) and starts it, silent.
 * Must be called after a click or key press: browsers block sound before that.
 */
export async function createRain(): Promise<Rain> {
    // created and resumed before the first `await`, while the click is still "active" (Safari needs that)
    const context = new AudioContext()
    void context.resume()
    const master = context.createGain()
    master.gain.value = 0
    master.connect(context.destination)

    const response = await fetch(rainFile())
    if (!response.ok) throw new Error(`rain sound: ${response.status}`)
    const buffer = await context.decodeAudioData(await response.arrayBuffer())

    const source = context.createBufferSource()
    source.buffer = buffer
    source.loop = true
    source.connect(master)
    source.start()
    return { context, master }
}

/** Fades the rain in (`on`) or out. */
export function fadeRain({ context, master }: Rain, on: boolean): void {
    const now = context.currentTime
    master.gain.cancelScheduledValues(now)
    master.gain.setValueAtTime(master.gain.value, now)
    master.gain.linearRampToValueAtTime(on ? RAIN_VOLUME : 0, now + RAIN_FADE_S)
}
