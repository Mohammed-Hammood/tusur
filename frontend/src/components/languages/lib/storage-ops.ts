import { ACTIVITY_DAYS, LESSON_PROGRESS_LIMIT, LESSONS_HISTORY_LIMIT, REVIEW_INTERVALS_DAYS, SAVED_WORDS_LIMIT } from "@/shared/constants"
import type { DailyActivityT, LessonHistoryItemT, LessonProgressT, SavedWordT } from "@/shared/types"
import type { LanguagesStorageT } from "../types"

/**
 * The changes of the saved data of the languages app, as pure functions: each one takes the data and gives the
 * fields that change (the reader store applies them; the persist middleware saves them).
 */
type DataT = LanguagesStorageT
type ChangeT = Partial<LanguagesStorageT>

/** Adds `key` to a list of keys waiting for the sync (once). */
const pending = (keys: string[], key: string): string[] => (keys.includes(key) ? keys : [...keys, key])

/** Opening a lesson again moves it to the top. */
export const withLessonOpened = (data: DataT, item: Omit<LessonHistoryItemT, "opened">): ChangeT => ({
    history: [
        { ...item, opened: new Date().toISOString() },
        ...data.history.filter((old) => !(old.id === item.id && old.lang === item.lang)),
    ].slice(0, LESSONS_HISTORY_LIMIT),
})

/** Saving a word again updates it, keeps its review progress and moves it to the top. */
export function withWordSaved(data: DataT, word: Omit<SavedWordT, "saved" | "box" | "due">): ChangeT {
    const now = new Date().toISOString()
    const old = data.words.find((item) => item.key === word.key)
    const next: SavedWordT = { ...word, saved: now, box: old?.box ?? 0, due: old?.due ?? now, updated: now }
    return {
        words: [next, ...data.words.filter((item) => item.key !== word.key)].slice(0, SAVED_WORDS_LIMIT),
        sync: {
            ...data.sync,
            pendingWords: pending(data.sync.pendingWords, word.key),
            deletedWords: data.sync.deletedWords.filter((item) => item.key !== word.key),
        },
    }
}

/** Result of a flashcard: "known" moves the word to the next box (longer wait), "again" back to box 0 (due now). */
export function withWordReviewed(data: DataT, key: string, known: boolean): ChangeT {
    return {
        words: data.words.map((item) => {
            if (item.key !== key) return item
            const box = known ? Math.min(item.box + 1, REVIEW_INTERVALS_DAYS.length) : 0
            const days = box === 0 ? 0 : REVIEW_INTERVALS_DAYS[box - 1]
            return { ...item, box, due: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString(), updated: new Date().toISOString() }
        }),
        sync: { ...data.sync, pendingWords: pending(data.sync.pendingWords, key) },
    }
}

/** Removes the words `remove` picks. They wait (as tombstones) until the account hears of it, so other devices delete them too. */
export function withWordsRemoved(data: DataT, remove: (word: SavedWordT) => boolean): ChangeT {
    const removed = data.words.filter(remove)
    const deleted = new Date().toISOString()
    const keys = new Set(removed.map((item) => item.key))
    return {
        words: data.words.filter((item) => !keys.has(item.key)),
        sync: {
            ...data.sync,
            pendingWords: data.sync.pendingWords.filter((key) => !keys.has(key)),
            deletedWords: [
                ...removed.map((item) => ({ key: item.key, lang: item.lang, deleted })),
                ...data.sync.deletedWords.filter((item) => !keys.has(item.key)),
            ].slice(0, SAVED_WORDS_LIMIT),
        },
    }
}

/** Saves the position of a lesson; "finished" stays true once the end was reached. */
export function withLessonProgress(data: DataT, item: Omit<LessonProgressT, "key" | "updated">): ChangeT {
    const key = `${item.lang}|${item.lessonId}`
    const old = data.progress.find((entry) => entry.key === key)
    const next: LessonProgressT = { ...item, key, finished: item.finished || !!old?.finished, updated: new Date().toISOString() }
    return {
        progress: [next, ...data.progress.filter((entry) => entry.key !== key)].slice(0, LESSON_PROGRESS_LIMIT),
        sync: { ...data.sync, pendingProgress: pending(data.sync.pendingProgress, key) },
    }
}

/** Adds to today's activity (local date). A lesson is counted once a day. */
export function withActivity(data: DataT, add: { lessonId?: number; seconds?: number; words?: number; reviews?: number }): ChangeT {
    const now = new Date()
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
    const today = data.activity.find((day) => day.date === date) ?? { date, lessons: [], seconds: 0, words: 0, reviews: 0 }
    const updated: DailyActivityT = {
        ...today,
        lessons: add.lessonId !== undefined && !today.lessons.includes(add.lessonId) ? [...today.lessons, add.lessonId] : today.lessons,
        seconds: today.seconds + Math.max(0, Math.round(add.seconds ?? 0)),
        words: today.words + Math.max(0, add.words ?? 0),
        reviews: today.reviews + Math.max(0, add.reviews ?? 0),
    }
    return { activity: [...data.activity.filter((day) => day.date !== date), updated].slice(-ACTIVITY_DAYS) }
}

/**
 * Prepares the device for a sync with the account `userId` (nothing changes when it already syncs with it).
 * - Never synced: everything on the device is sent once (it joins the account).
 * - Synced with another account: that account's words and progress leave the device; this account's come next.
 */
export function withSyncStarted(data: DataT, userId: number): ChangeT {
    if (data.sync.userId === userId) return {}
    if (data.sync.userId === null) {
        return {
            sync: {
                userId,
                cursor: null,
                pendingWords: data.words.map((item) => item.key),
                pendingProgress: data.progress.map((item) => item.key),
                deletedWords: [],
            },
        }
    }
    return { words: [], progress: [], sync: { userId, cursor: null, pendingWords: [], pendingProgress: [], deletedWords: [] } }
}

export type SyncAnswerT = { cursor: string; words: (SavedWordT & { deleted?: boolean })[]; progress: LessonProgressT[] }
/** What one sync request carried: the `updated` of each word / lesson sent, and the deleted words. */
export type SyncSentT = { words: Map<string, string>; progress: Map<string, string>; deleted: Set<string> }

/**
 * Applies the answer of a sync: what the account changed (the newest change of each word / lesson wins), the new
 * cursor, and the end of the waiting changes that were `sent` (a change made during the request keeps waiting).
 */
export function withSyncFinished(data: DataT, userId: number, answer: SyncAnswerT, sent: SyncSentT): ChangeT {
    const sync = data.sync
    if (sync.userId !== userId) return {}
    const time = (value: string | undefined) => (value ? Date.parse(value) || 0 : 0)

    // the changes that were sent and did not change again since
    const wordByKey = new Map(data.words.map((item) => [item.key, item]))
    const progressByKey = new Map(data.progress.map((item) => [item.key, item]))
    const deletedWords = sync.deletedWords.filter((item) => !sent.deleted.has(item.key))

    for (const word of answer.words) {
        const local = wordByKey.get(word.key)
        const tombstone = deletedWords.find((item) => item.key === word.key)
        const newest = Math.max(time(local?.updated ?? local?.saved), time(tombstone?.deleted))
        if (time(word.updated) <= newest && (local || tombstone)) continue // this device has a newer change
        if (word.deleted) wordByKey.delete(word.key)
        else {
            const { deleted: _deleted, ...rest } = word
            wordByKey.set(word.key, rest)
        }
    }
    for (const item of answer.progress) {
        const local = progressByKey.get(item.key)
        if (local && time(local.updated) >= time(item.updated)) continue
        progressByKey.set(item.key, { ...item, finished: item.finished || !!local?.finished })
    }

    const newestFirst = <T,>(items: T[], date: (item: T) => string | undefined) =>
        [...items].sort((a, b) => time(date(b)) - time(date(a)))
    const localWords = new Map(data.words.map((item) => [item.key, item]))
    const localProgress = new Map(data.progress.map((item) => [item.key, item]))
    return {
        words: newestFirst([...wordByKey.values()], (item) => item.saved).slice(0, SAVED_WORDS_LIMIT),
        progress: newestFirst([...progressByKey.values()], (item) => item.updated).slice(0, LESSON_PROGRESS_LIMIT),
        sync: {
            ...sync,
            cursor: answer.cursor,
            pendingWords: sync.pendingWords.filter((key) => !sent.words.has(key) || (localWords.get(key)?.updated ?? "") !== sent.words.get(key)),
            pendingProgress: sync.pendingProgress.filter((key) => !sent.progress.has(key) || (localProgress.get(key)?.updated ?? "") !== sent.progress.get(key)),
            deletedWords,
        },
    }
}
