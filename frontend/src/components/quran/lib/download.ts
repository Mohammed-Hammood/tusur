import { surahLatinName } from "./data/surah-names";
import { toast } from "react-toastify";
import { qt } from "./i18n";
import {
  ayahAudioUrls,
  getReciter,
  isSurahReciter,
  surahAudioUrls,
} from "./reciters";

/**
 * Audio download helpers. The CDN serves one MP3 per ayah, so a range or a
 * whole surah is downloaded as the ayah files joined end-to-end into one MP3.
 */

const slug = (s: string) => s.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");

async function fetchAyahBlob(
  reciterId: string,
  surah: number,
  ayah: number,
  signal?: AbortSignal,
): Promise<Blob> {
  let lastError: unknown = new Error("No audio source");
  // Same bitrate fallbacks the player uses.
  for (const url of ayahAudioUrls(reciterId, surah, ayah)) {
    try {
      const res = await fetch(url, { signal });
      if (res.ok) return await res.blob();
      lastError = new Error(`HTTP ${res.status}`);
    } catch (e) {
      if (signal?.aborted) throw e;
      lastError = e;
    }
  }
  throw lastError;
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

type Options = {
  reciterId: string;
  surah: number;
  surahName: string;
  from: number;
  to: number;
  /** True when [from, to] is the whole surah (affects file name only). */
  whole?: boolean;
};

export async function downloadAyahs(options: Options) {
  if (isSurahReciter(options.reciterId)) return downloadSurahFile(options);
  return downloadAyahRange(options);
}

async function downloadAyahRange({
  reciterId,
  surah,
  surahName,
  from,
  to,
  whole = false,
}: Options) {
  const reciter = getReciter(reciterId);
  const count = to - from + 1;
  const t = qt;
  const label = whole
    ? t("download.full_surah", { name: surahName })
    : count === 1
      ? `${surahName} ${surah}:${from}`
      : `${surahName} ${surah}:${from}–${to}`;
  const part = whole ? "" : count === 1 ? `-ayah-${from}` : `-${from}-${to}`;
  const filename = `${String(surah).padStart(3, "0")}-${slug(surahLatinName(surah))}${part}-${slug(reciter.name)}.mp3`;

  const id = toast.loading(t("download.progress", { label }));
  const controller = new AbortController();
  try {
    const parts: Blob[] = new Array(count);
    let done = 0;
    let next = 0;
    // A few files at a time: fast, but kind to the CDN.
    const worker = async () => {
      while (next < count) {
        const i = next++;
        parts[i] = await fetchAyahBlob(
          reciterId,
          surah,
          from + i,
          controller.signal,
        );
        done += 1;
        if (count > 1) {
          toast.update(id, { render: t("download.progress_n", { label, done, count }) });
        }
      }
    };
    await Promise.all(
      Array.from({ length: Math.min(4, count) }, () => worker()),
    );
    saveBlob(new Blob(parts, { type: "audio/mpeg" }), filename);
    toast.update(id, { render: `${t("download.ready")} — ${filename}`, type: "success", isLoading: false, autoClose: 4000 });
  } catch (e) {
    controller.abort();
    // Most likely the CDN blocked a cross-origin read: hand a single file to
    // the browser instead (it opens/plays it and offers "Save as").
    if (count === 1) {
      window.open(ayahAudioUrls(reciterId, surah, from)[0], "_blank", "noopener");
      toast.update(id, { render: `${t("download.opened")} — ${t("download.opened_desc")}`, type: "info", isLoading: false, autoClose: 5000 });
    } else {
      toast.update(id, { render: `${t("download.failed")} — ${e instanceof Error ? e.message : t("download.check_connection")}`, type: "error", isLoading: false, autoClose: 6000 });
    }
  }
}

/** Surah-level reciters: the CDN already has the whole surah as one MP3. */
async function downloadSurahFile({
  reciterId,
  surah,
  surahName,
}: Pick<Options, "reciterId" | "surah" | "surahName">) {
  const reciter = getReciter(reciterId);
  const label = surahName;
  const filename = `${String(surah).padStart(3, "0")}-${slug(surahLatinName(surah))}-${slug(reciter.id)}.mp3`;
  const id = toast.loading(qt("download.progress", { label }));
  const urls = surahAudioUrls(reciterId, surah);
  try {
    let blob: Blob | null = null;
    for (const url of urls) {
      try {
        const res = await fetch(url);
        if (res.ok) {
          blob = await res.blob();
          break;
        }
      } catch {
        /* try the next bitrate */
      }
    }
    if (!blob) throw new Error("No audio source");
    saveBlob(blob, filename);
    toast.update(id, { render: `${qt("download.ready")} — ${filename}`, type: "success", isLoading: false, autoClose: 4000 });
  } catch {
    // Most likely a cross-origin block: open the file so the browser can save it.
    window.open(urls[0], "_blank", "noopener");
    toast.update(id, { render: `${qt("download.opened")} — ${qt("download.opened_desc")}`, type: "info", isLoading: false, autoClose: 5000 });
  }
}
