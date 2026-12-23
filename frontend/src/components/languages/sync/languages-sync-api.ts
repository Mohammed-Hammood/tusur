import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"
import type { LessonProgressT, SavedWordT } from "@/shared/types"

/** A saved word as the API has it (snake_case, deletions as tombstones). */
type ApiWordT = {
    key: string
    lang: string
    text?: string
    translation?: string
    sentence?: string
    lesson_id?: number
    lesson_title?: string
    saved_at?: string | null
    box?: number
    due_at?: string | null
    deleted: boolean
    updated_at: string
}

type ApiProgressT = {
    key: string
    lang: string
    lesson_id: number
    course_id: number | null
    time: number
    sentence?: number
    finished: boolean
    updated_at: string
}

type SyncAnswerT = { server_time: string; words: ApiWordT[]; progress: ApiProgressT[] }

export type SyncedWordT = SavedWordT & { deleted?: boolean }

export const wordToApi = (word: SavedWordT): ApiWordT => ({
    key: word.key,
    lang: word.lang,
    text: word.text.slice(0, 200),
    translation: word.translation.slice(0, 500),
    sentence: word.sentence.slice(0, 1000),
    // negative: a lesson of the site's own courses
    lesson_id: Math.trunc(word.lessonId) || 0,
    lesson_title: word.lessonTitle.slice(0, 300),
    saved_at: word.saved || null,
    box: Math.max(0, Math.trunc(word.box) || 0),
    due_at: word.due || null,
    deleted: false,
    updated_at: word.updated || word.saved || new Date().toISOString(),
})

export const deletionToApi = (item: { key: string; lang: string; deleted: string }): ApiWordT => ({
    key: item.key,
    lang: item.lang,
    deleted: true,
    updated_at: item.deleted,
})

export const progressToApi = (item: LessonProgressT): ApiProgressT => ({
    key: item.key,
    lang: item.lang,
    lesson_id: item.lessonId,
    course_id: item.courseId,
    time: Math.max(0, item.time || 0),
    sentence: Math.max(0, item.sentence || 0),
    finished: item.finished,
    updated_at: item.updated || new Date().toISOString(),
})

const wordFromApi = (word: ApiWordT): SyncedWordT => ({
    key: word.key,
    lang: word.lang,
    text: word.text ?? "",
    translation: word.translation ?? "",
    sentence: word.sentence ?? "",
    lessonId: word.lesson_id ?? 0,
    lessonTitle: word.lesson_title ?? "",
    saved: word.saved_at ?? word.updated_at,
    box: word.box ?? 0,
    due: word.due_at ?? word.updated_at,
    updated: word.updated_at,
    deleted: word.deleted,
})

const progressFromApi = (item: ApiProgressT): LessonProgressT => ({
    key: item.key,
    lang: item.lang,
    lessonId: item.lesson_id,
    courseId: item.course_id,
    time: item.time,
    sentence: item.sentence ?? 0,
    finished: item.finished,
    updated: item.updated_at,
})

/** POST /languages/sync: sends the changes of this device, answers the changes of the account since `since`. */
export async function syncLanguages(
    token: string,
    payload: { since: string | null; words: ApiWordT[]; progress: ApiProgressT[] },
    keepalive = false,
): Promise<{ cursor: string; words: SyncedWordT[]; progress: LessonProgressT[] }> {
    const answer = await request<SyncAnswerT>(Endpoints.languagesSync, { method: "POST", body: payload, token, keepalive })
    return { cursor: answer.server_time, words: answer.words.map(wordFromApi), progress: answer.progress.map(progressFromApi) }
}
