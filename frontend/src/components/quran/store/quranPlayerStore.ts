import { createPersistedStore } from "@/shared/lib/persisted-store";
import { DEFAULT_RECITER_ID, isSurahReciter, reciterName, RECITERS, trackAudioUrls, qLang, qt, surahName } from "../lib";
import { useQuranSettingsStore } from "./quranSettingsStore";

/**
 * Global audio player.
 *
 * A single HTMLAudioElement lives at module level, outside React, so playback
 * survives route changes and component unmounts. React only reads the store.
 * `<GlobalPlayer />` is mounted once in the root layout.
 */

export type Track = {
  surah: number;
  surahName: string;
  surahArabicName: string;
  total: number;
};

export type PlayerStatus = "idle" | "loading" | "playing" | "paused" | "error";

/** What gets repeated: nothing, the current ayah, an ayah range, or the surah. */
export type RepeatMode = "off" | "ayah" | "range" | "surah";
/** How many times the selection is played in total. 0 = unlimited. */
export type RepeatTimes = 1 | 2 | 3 | 0;

export const REPEAT_TIMES: RepeatTimes[] = [1, 2, 3, 0];

/** Skip step of the previous/next buttons for whole-surah audio. */
const SKIP_SECONDS = 10;

type PlayerState = {
  track: Track | null;
  /** Current ayah number within the surah. */
  ayah: number;
  status: PlayerStatus;
  currentTime: number;
  duration: number;
  reciterId: string;
  volume: number;
  repeatMode: RepeatMode;
  repeatTimes: RepeatTimes;
  /** Inclusive ayah range used when repeatMode is "range". */
  rangeFrom: number;
  rangeTo: number;
  /** Which pass of the repeated selection is playing (1-based). */
  repeatPass: number;
  setRepeatMode: (m: RepeatMode) => void;
  setRepeatTimes: (t: RepeatTimes) => void;
  setRange: (from: number, to: number) => void;
  /** Seek within the whole surah. `fraction` is 0–1 across all ayahs. */
  seekSurah: (fraction: number) => void;
  playAyah: (track: Track, ayah: number) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seek: (seconds: number) => void;
  stop: () => void;
  setReciter: (id: string) => void;
  setVolume: (v: number) => void;
};

/* ---------- imperative audio engine (module scope) ---------- */

let audio: HTMLAudioElement | null = null;
let urls: string[] = [];
let candidate = 0;
/** Seek here once metadata of the new source has loaded. */
let resumeAt: number | null = null;
/** True between assigning a new src and its metadata loading. */
let switching = false;
/** Like resumeAt, but a 0–1 fraction of the new ayah's duration. */
let resumeFraction: number | null = null;

function getAudio(): HTMLAudioElement {
  if (audio) return audio;
  const a = new Audio();
  a.preload = "auto";
  a.volume = usePlayerStore.getState().volume;
  audio = a;

  const set = usePlayerStore.setState;

  a.addEventListener("loadstart", () => {
    // Only when we intend to play (a paused reload must stay "paused").
    if (!a.paused && usePlayerStore.getState().track) set({ status: "loading" });
  });
  a.addEventListener("waiting", () => {
    if (!a.paused) set({ status: "loading" });
  });
  a.addEventListener("playing", () => set({ status: "playing" }));
  a.addEventListener("pause", () => {
    if (switching || a.ended || !a.getAttribute("src")) return;
    if (usePlayerStore.getState().track) set({ status: "paused" });
  });
  a.addEventListener("loadedmetadata", () => {
    switching = false;
    if (resumeAt !== null) {
      a.currentTime = Math.min(resumeAt, a.duration || resumeAt);
      resumeAt = null;
    } else if (resumeFraction !== null && Number.isFinite(a.duration)) {
      a.currentTime = resumeFraction * a.duration;
      resumeFraction = null;
    }
    set({ duration: Number.isFinite(a.duration) ? a.duration : 0 });
  });
  a.addEventListener("durationchange", () =>
    set({ duration: Number.isFinite(a.duration) ? a.duration : 0 }),
  );
  a.addEventListener("timeupdate", () => set({ currentTime: a.currentTime }));
  a.addEventListener("ended", () => {
    const st = usePlayerStore.getState();
    const { track, ayah } = st;
    if (!track) return;

    // Surah-level reciter: one file per surah, so "repeat" means the whole surah.
    if (isSurahReciter(st.reciterId)) {
      if (st.repeatMode !== "off" && (st.repeatTimes === 0 || st.repeatPass < st.repeatTimes)) {
        set({ repeatPass: st.repeatPass + 1 });
        loadCurrent(0, true);
        return;
      }
      set({ status: "paused", currentTime: a.duration || 0, repeatPass: 1 });
      return;
    }

    // 1. Repeat logic: only while the ayah is inside the selected segment.
    const seg = repeatSegment(st);
    if (seg && ayah >= seg.start && ayah <= seg.end) {
      if (ayah < seg.end) {
        set({ ayah: ayah + 1 });
        loadCurrent(0, true);
        return;
      }
      // Last ayah of the segment: start another pass or finish.
      const pass = st.repeatPass;
      if (st.repeatTimes === 0 || pass < st.repeatTimes) {
        set({ ayah: seg.start, repeatPass: pass + 1 });
        loadCurrent(0, true);
        return;
      }
      set({ status: "paused", currentTime: a.duration || 0, repeatPass: 1 });
      return;
    }

    // 2. Normal behaviour.
    const autoplay = useQuranSettingsStore.getState().autoPlayNext;
    if (autoplay && ayah < track.total) {
      st.next();
    } else {
      set({ status: "paused", currentTime: a.duration || 0 });
    }
  });
  a.addEventListener("error", () => {
    if (!a.getAttribute("src")) return; // fired by clearing src in stop()
    if (candidate + 1 < urls.length) {
      // Try the next candidate bitrate for this reciter.
      candidate += 1;
      a.src = urls[candidate];
      void a.play().catch(() => {});
      return;
    }
    set({ status: "error" });
  });

  setupMediaSession();
  return a;
}

/** The ayah segment that repeat applies to, or null when repeat is off. */
function repeatSegment(
  st: Pick<PlayerState, "track" | "ayah" | "repeatMode" | "rangeFrom" | "rangeTo">,
): { start: number; end: number } | null {
  if (!st.track) return null;
  switch (st.repeatMode) {
    case "ayah":
      return { start: st.ayah, end: st.ayah };
    case "range": {
      const total = st.track.total;
      const a = Math.min(Math.max(1, st.rangeFrom), total);
      const b = Math.min(Math.max(1, st.rangeTo), total);
      return { start: Math.min(a, b), end: Math.max(a, b) };
    }
    case "surah":
      return { start: 1, end: st.track.total };
    default:
      return null;
  }
}

function loadCurrent(startAt: number, autoplay: boolean, fraction?: number) {
  const { track, ayah, reciterId } = usePlayerStore.getState();
  if (!track) return;
  const a = getAudio();

  urls = trackAudioUrls(reciterId, track.surah, ayah);
  candidate = 0;
  switching = true;
  resumeAt = startAt > 0 ? startAt : null;
  resumeFraction = fraction !== undefined && fraction > 0 ? fraction : null;
  a.src = urls[0];
  a.load();

  usePlayerStore.setState({
    status: autoplay ? "loading" : "paused",
    currentTime: startAt,
    duration: 0,
  });

  if (autoplay) {
    a.play().catch((err: unknown) => {
      // AbortError = superseded by another load; ignore.
      if (err instanceof DOMException && err.name === "AbortError") return;
      // Autoplay blocked, etc.
      usePlayerStore.setState({ status: "paused" });
    });
  }
  updateMediaSession();
}

function setupMediaSession() {
  if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
  const ms = navigator.mediaSession;
  const s = () => usePlayerStore.getState();
  ms.setActionHandler("play", () => s().toggle());
  ms.setActionHandler("pause", () => s().toggle());
  ms.setActionHandler("previoustrack", () => s().prev());
  ms.setActionHandler("nexttrack", () => s().next());
  ms.setActionHandler("seekto", (d) => {
    if (typeof d.seekTime === "number") s().seek(d.seekTime);
  });
}

function updateMediaSession() {
  if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
  const { track, ayah, reciterId } = usePlayerStore.getState();
  if (!track || typeof MediaMetadata === "undefined") return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: isSurahReciter(reciterId)
      ? surahName(qLang(), track.surah)
      : `${surahName(qLang(), track.surah)} — ${qt("common.ayah")} ${ayah}`,
    artist: reciterName(reciterId),
    album: "Holy Quran",
  });
}

/* ---------- store ---------- */

/** What is saved on this device (under `wot:quran-player`): only preferences, never the playback state. */
type PlayerStorageT = Pick<PlayerState, "reciterId" | "volume" | "repeatMode" | "repeatTimes">;

/** Turns anything read from the storage into valid preferences. */
export function repairPlayerPrefs(saved: unknown): PlayerStorageT {
  const p = (saved && typeof saved === "object" ? saved : {}) as Partial<Record<keyof PlayerStorageT, unknown>>;
  const reciterId = typeof p.reciterId === "string" && RECITERS.some((r) => r.id === p.reciterId) ? p.reciterId : DEFAULT_RECITER_ID;
  const modes: RepeatMode[] = isSurahReciter(reciterId) ? ["off", "surah"] : ["off", "ayah", "surah"];
  return {
    reciterId,
    volume: typeof p.volume === "number" && Number.isFinite(p.volume) ? Math.max(0, Math.min(1, p.volume)) : 1,
    repeatMode: modes.includes(p.repeatMode as RepeatMode) ? (p.repeatMode as RepeatMode) : "off",
    repeatTimes: REPEAT_TIMES.includes(p.repeatTimes as RepeatTimes) ? (p.repeatTimes as RepeatTimes) : 1,
  };
}

export const usePlayerStore = createPersistedStore<PlayerState, PlayerStorageT>(
    (set, get) => ({
      track: null,
      ayah: 1,
      status: "idle",
      currentTime: 0,
      duration: 0,
      reciterId: DEFAULT_RECITER_ID,
      volume: 1,
      repeatMode: "off",
      repeatTimes: 1,
      rangeFrom: 1,
      rangeTo: 1,
      repeatPass: 1,

      setRepeatMode: (repeatMode) => {
        const { track, ayah, rangeFrom, rangeTo } = get();
        const patch: Partial<PlayerState> = { repeatMode, repeatPass: 1 };
        // Sensible starting range: current ayah and the next four.
        if (repeatMode === "range" && track && rangeFrom === rangeTo) {
          patch.rangeFrom = ayah;
          patch.rangeTo = Math.min(track.total, ayah + 4);
        }
        set(patch);
      },

      setRepeatTimes: (repeatTimes) => set({ repeatTimes, repeatPass: 1 }),

      setRange: (from, to) => {
        const { track } = get();
        const max = track?.total ?? 286;
        const a = Math.min(Math.max(1, Math.round(from)), max);
        const b = Math.min(Math.max(1, Math.round(to)), max);
        set({ rangeFrom: Math.min(a, b), rangeTo: Math.max(a, b), repeatPass: 1 });
      },

      seekSurah: (fraction) => {
        const { track, ayah, status, duration } = get();
        if (!track) return;
        const f = Math.max(0, Math.min(1, fraction));
        // Whole-surah file: the bar maps straight onto the audio.
        if (isSurahReciter(get().reciterId)) {
          if (duration > 0) get().seek(f * duration);
          return;
        }
        // Each ayah owns an equal slice of the bar (matches the progress shown).
        const pos = f * track.total;
        const target = Math.min(track.total, Math.floor(pos) + 1);
        const within = f >= 1 ? 1 : pos - Math.floor(pos);
        if (target === ayah && duration > 0) {
          get().seek(within * duration);
          return;
        }
        const keepPlaying = status === "playing" || status === "loading";
        set({ ayah: target, repeatPass: 1 });
        loadCurrent(0, keepPlaying || status === "idle", within);
      },

      playAyah: (track, ayah) => {
        // A surah-level reciter can't start at an ayah: play the surah from the top.
        set({ track, ayah: isSurahReciter(get().reciterId) ? 1 : ayah, repeatPass: 1 });
        loadCurrent(0, true);
      },

      toggle: () => {
        const { track, status } = get();
        if (!track) return;
        const a = getAudio();
        if (status === "error") {
          loadCurrent(0, true);
          return;
        }
        if (a.paused) {
          a.play().catch(() => set({ status: "paused" }));
        } else {
          a.pause();
          set({ status: "paused" });
        }
      },

      next: () => {
        const { track, ayah, currentTime, reciterId } = get();
        if (track && isSurahReciter(reciterId)) {
          get().seek(currentTime + SKIP_SECONDS); // whole-surah file: skip forward
          return;
        }
        if (!track || ayah >= track.total) return;
        set({ ayah: ayah + 1 });
        loadCurrent(0, true);
      },

      prev: () => {
        const { track, ayah, currentTime, reciterId } = get();
        if (!track) return;
        if (isSurahReciter(reciterId)) {
          get().seek(Math.max(0, currentTime - SKIP_SECONDS)); // whole-surah file: skip back
          return;
        }
        // Like most players: restart the current ayah first, then go back.
        if (currentTime > 3 || ayah <= 1) {
          get().seek(0);
          return;
        }
        set({ ayah: ayah - 1 });
        loadCurrent(0, true);
      },

      seek: (seconds) => {
        const a = getAudio();
        const max = Number.isFinite(a.duration) ? a.duration : seconds;
        const t = Math.max(0, Math.min(seconds, max));
        a.currentTime = t;
        set({ currentTime: t });
      },

      stop: () => {
        if (audio) {
          audio.pause();
          audio.removeAttribute("src");
          audio.load();
        }
        switching = false;
        resumeAt = null;
        resumeFraction = null;
        set({
          track: null,
          ayah: 1,
          repeatPass: 1,
          status: "idle",
          currentTime: 0,
          duration: 0,
        });
      },

      setReciter: (id) => {
        if (!RECITERS.some((r) => r.id === id)) return;
        const { track, status, currentTime, reciterId: before } = get();
        const kindChanged = isSurahReciter(before) !== isSurahReciter(id);
        const { repeatMode } = get();
        set({
          reciterId: id,
          ...(kindChanged ? { ayah: 1, repeatPass: 1 } : {}),
          // Ayah/range repeat doesn't exist for whole-surah audio.
          ...(isSurahReciter(id) && (repeatMode === "ayah" || repeatMode === "range")
            ? { repeatMode: "surah" as RepeatMode }
            : {}),
        });
        // Keep the position (unless ayah audio <-> surah audio, whose positions
        // don't match); keep playing only if it was playing.
        if (track) loadCurrent(kindChanged ? 0 : currentTime, status !== "paused");
      },

      setVolume: (v) => {
        const volume = Math.max(0, Math.min(1, v));
        if (audio) audio.volume = volume;
        set({ volume });
      },
    }),
    {
      name: "quran-player",
      version: 1,
      // the volume slider changes it continuously
      saveDelay: 300,
      // a range belongs to one surah: it is not kept
      save: (s) => ({
        reciterId: s.reciterId,
        volume: s.volume,
        repeatMode: s.repeatMode === "range" ? "off" : s.repeatMode,
        repeatTimes: s.repeatTimes,
      }),
      repair: repairPlayerPrefs,
    },
);

// the saved volume reaches an audio element created before the data was read
usePlayerStore.subscribe((state, previous) => {
  if (audio && state.volume !== previous.volume) audio.volume = state.volume;
});
