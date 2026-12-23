"use client"
import { useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "react-toastify"
import { RiTranslate2, RiUploadLine } from "react-icons/ri"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { useOwnCoursesCache } from "@/components/languages/queries"
import { Button } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"

/** The API refuses bigger requests (Django's DATA_UPLOAD_MAX_MEMORY_SIZE). */
const MAX_FILE_BYTES = 2.5 * 1024 * 1024

/** What a file holds: the API checks every field (backend/languages/serializers.py, CoursesImportSerializer). */
const EXAMPLE = `{
  "courses": [
    {
      "language": "es",
      "title": "Spanish for beginners",
      "description": "",
      "level": 1,
      "is_public": false,
      "lessons": [
        {
          "title": "Hola",
          "text": "Hola, ¿qué tal?\\n\\nMuy bien.",
          "audio_url": "",
          "duration": 0
        }
      ]
    }
  ]
}`

class ImportFileError extends Error {}

/** `{ courses: [...] }`, a list of courses or one course: always `{ courses: [...] }`. */
function readCourses(text: string): { courses: unknown[] } {
    let data: unknown
    try {
        data = JSON.parse(text)
    } catch {
        throw new ImportFileError("backup_error_not_json")
    }
    const courses = Array.isArray(data)
        ? data
        : data && typeof data === "object" && "courses" in data
            ? (data as { courses: unknown }).courses
            : data && typeof data === "object" ? [data] : null
    if (!Array.isArray(courses) || courses.length === 0) throw new ImportFileError("languages_import_error_empty")
    return { courses }
}

/**
 * Admins' side card: adds the site's own courses of the languages app, with their lessons, from a JSON file.
 * Always as new courses (nothing is replaced); one wrong course and nothing is added. Texts live in admin.json.
 */
export function LanguagesImportCard() {
    const { t, i18n } = useTranslation("admin")
    const { token } = useAuth()
    const handleError = useApiErrorHandler()
    const refreshCourses = useOwnCoursesCache()
    const fileInput = useRef<HTMLInputElement>(null)
    const [busy, setBusy] = useState(false)
    const toastOptions = { position: "top-center" as const, rtl: i18n.dir() === "rtl" }

    const importFile = async (file: File | undefined) => {
        if (fileInput.current) fileInput.current.value = ""
        if (!file) return
        if (file.size > MAX_FILE_BYTES) {
            toast.error(t("languages_import_error_size"), toastOptions)
            return
        }
        setBusy(true)
        try {
            const body = readCourses(await file.text())
            const result = await request<{ courses: number; lessons: number }>(Endpoints.languagesCoursesImport, { method: "POST", body, token })
            toast.success(t("languages_import_done", result), { ...toastOptions, autoClose: 8000 })
            void refreshCourses()
        } catch (error) {
            if (error instanceof ImportFileError) toast.error(t(error.message), toastOptions)
            else handleError(error)
        } finally {
            setBusy(false)
        }
    }

    return (
        <CollapsibleSideCard
            title={<span className="flex items-center gap-2"><RiTranslate2 aria-hidden /> {t("languages_import_title")}</span>}
            label={t("languages_import_title")}
        >
            <div className="flex flex-col gap-3">
                <p className="text-xs text-muted-foreground">{t("languages_import_description")}</p>
                <details className="rounded-md border">
                    <summary className="cursor-pointer select-none px-2 py-1.5 text-xs font-medium">{t("languages_import_format")}</summary>
                    <pre dir="ltr" className="max-h-72 overflow-auto border-t p-2 text-[11px] leading-snug">{EXAMPLE}</pre>
                    <p className="border-t p-2 text-xs text-muted-foreground">{t("languages_import_format_help")}</p>
                </details>
                <Button type="button" variant="outline" className="gap-2" disabled={busy} onClick={() => fileInput.current?.click()}>
                    <RiUploadLine aria-hidden /> {t(busy ? "languages_import_busy" : "languages_import_pick")}
                </Button>
                <input
                    ref={fileInput}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    aria-hidden
                    tabIndex={-1}
                    onChange={(e) => void importFile(e.target.files?.[0])}
                />
            </div>
        </CollapsibleSideCard>
    )
}
