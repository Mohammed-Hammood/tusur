import { createPersistedStore } from "@/shared/lib/persisted-store";
import { z } from "zod";

export const bookmarkSchema = z.object({
  key: z.string(),
  surah: z.number(),
  ayah: z.number(),
  surahName: z.string(),
  surahArabicName: z.string(),
  arabic: z.string(),
  translation: z.string(),
  createdAt: z.number(),
});
export type Bookmark = z.infer<typeof bookmarkSchema>;

export const lastReadSchema = z.object({
  surah: z.number(),
  ayah: z.number(),
  surahName: z.string(),
});
export type LastRead = z.infer<typeof lastReadSchema>;

export const bookmarkKey = (surah: number, ayah: number) => `${surah}:${ayah}`;

/** What is saved on this device (under `wot:quran-bookmarks`). */
type BookmarksStorageT = {
  bookmarks: Bookmark[];
  lastRead: LastRead | null;
};

type BookmarksState = BookmarksStorageT & {
  toggleBookmark: (b: Omit<Bookmark, "key" | "createdAt">) => boolean;
  removeBookmark: (key: string) => void;
  clearBookmarks: () => void;
  setLastRead: (l: LastRead) => void;
};

/** Turns anything read from the storage into valid data (corrupted data cannot crash the app). */
export function repairBookmarks(saved: unknown): BookmarksStorageT {
  const p = (saved && typeof saved === "object" ? saved : {}) as Record<string, unknown>;
  const bookmarks = z.array(bookmarkSchema).safeParse(p.bookmarks);
  const lastRead = lastReadSchema.nullable().safeParse(p.lastRead ?? null);
  return {
    bookmarks: bookmarks.success ? bookmarks.data : [],
    lastRead: lastRead.success ? lastRead.data : null,
  };
}

export const useBookmarksStore = createPersistedStore<BookmarksState, BookmarksStorageT>(
    (set, get) => ({
      bookmarks: [],
      lastRead: null,
      /** Returns true when the ayah is now bookmarked. */
      toggleBookmark: (b) => {
        const key = bookmarkKey(b.surah, b.ayah);
        const exists = get().bookmarks.some((x) => x.key === key);
        set((s) => ({
          bookmarks: exists
            ? s.bookmarks.filter((x) => x.key !== key)
            : [{ ...b, key, createdAt: Date.now() }, ...s.bookmarks],
        }));
        return !exists;
      },
      removeBookmark: (key) =>
        set((s) => ({ bookmarks: s.bookmarks.filter((x) => x.key !== key) })),
      clearBookmarks: () => set({ bookmarks: [] }),
      setLastRead: (lastRead) => set({ lastRead }),
    }),
    {
      name: "quran-bookmarks",
      version: 1,
      save: ({ bookmarks, lastRead }) => ({ bookmarks, lastRead }),
      repair: repairBookmarks,
    },
);
