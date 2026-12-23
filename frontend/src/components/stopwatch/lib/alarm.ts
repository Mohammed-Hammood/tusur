/**
 * The alarm of a finished countdown: a few beeps (Web Audio, no sound file), a vibration on phones
 * and a system notification when the tab is in the background (if the visitor allowed them).
 * Browsers only play sound after a click on the page: `prepareAlarm()` is called by the Start button.
 */
let audio: AudioContext | null = null

/** Call it from a click (Start of a countdown): unlocks the sound and asks once for notifications. */
export function prepareAlarm(): void {
    try {
        audio ??= new AudioContext()
        if (audio.state === "suspended") void audio.resume()
    } catch {
        audio = null // no Web Audio: the toast and the notification are still shown
    }
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
        void Notification.requestPermission().catch(() => undefined)
    }
}

function beep(context: AudioContext, at: number): void {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = "sine"
    oscillator.frequency.value = 880
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(0.3, at + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.25)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(at)
    oscillator.stop(at + 0.3)
}

export function playAlarm(title: string, body: string): void {
    if (audio && audio.state !== "closed") {
        const start = audio.currentTime + 0.05
        for (let i = 0; i < 6; i++) beep(audio, start + i * 0.4 + (i >= 3 ? 0.4 : 0))
    }
    navigator.vibrate?.([300, 150, 300, 150, 300])
    if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.visibilityState !== "visible") {
        try {
            new Notification(title, { body, icon: "/icons/icon-192x192.png", tag: "stopwatch-countdown" })
        } catch {
            // some mobile browsers only allow notifications from a service worker
        }
    }
}
