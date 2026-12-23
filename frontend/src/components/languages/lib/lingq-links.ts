/** Public pages on lingq.com (LingQ opens them in the visitor's LingQ language and asks to sign in when needed). */
export const lingqCourseUrl = (lang: string, courseId: number | string): string =>
    `https://www.lingq.com/learn/${encodeURIComponent(lang)}/web/library/course/${courseId}`

export const lingqLessonUrl = (lang: string, lessonId: number | string): string =>
    `https://www.lingq.com/learn/${encodeURIComponent(lang)}/web/reader/${lessonId}`
