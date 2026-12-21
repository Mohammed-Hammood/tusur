"use client"
import { useCallback } from "react"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"
import { toast } from "react-toastify"
import { ApiError } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"
import { useAuth } from "./useAuth"

const RTL_LANGUAGES = ["ar", "arabic", "fa"]

/**
 * The common reaction to a failed API call (what `useFetch` did): a 401 of the new API logs the user out
 * (the token belongs to it: the old API, still used by some apps, answers 401 to it and that must not log out),
 * 404 opens the 404 page, anything else shows the message of the API in a translated toast.
 * Use it as `onError` of a mutation: `onError: handleError`.
 * `{ silent: true }` (background polling) keeps the 401 / 404 reactions but shows no toast.
 */
export function useApiErrorHandler({ silent = false }: { silent?: boolean } = {}) {
    const { logout } = useAuth()
    const router = useRouter()
    const { t, i18n: { language } } = useTranslation()
    const rtl = RTL_LANGUAGES.includes(language)

    return useCallback((error: unknown): void => {
        const status = error instanceof ApiError ? error.status : undefined

        if (status === 401 && (error as ApiError).url.startsWith(Endpoints.apiURL)) logout()
        if (status === 404) {
            router.replace("/404")
            return
        }

        if (silent) return

        // A message the API sent is translated when there is a key for it, otherwise it is shown as it is.
        const hasMessage = error instanceof ApiError && !error.message.startsWith("Request failed")
        toast.error(t(hasMessage ? (error as ApiError).message : "Something went wrong"), {
            position: rtl ? "top-right" : "top-left",
            closeOnClick: true,
            theme: "colored",
            autoClose: 2000,
            pauseOnHover: true,
            draggable: true,
            rtl,
        })
    }, [logout, router, silent, t, rtl])
}
