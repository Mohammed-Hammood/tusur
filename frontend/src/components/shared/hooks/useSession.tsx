"use client"
import { useEffect, useRef } from "react"
import { useQuery } from "@tanstack/react-query"
import { toast } from "react-toastify"
import { useTranslation } from "react-i18next"
import { ApiError } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"
import { Visitor } from "@/shared/lib"
import { useAuthStore } from "@/shared/store"
import { fetchCurrentUser } from "../current-user/current-user-api"
import { useAuth } from "./useAuth"

/**
 * Finishes in the browser what the server started (_providers/load-session.ts). The server already put the
 * logged in user in the auth store; this only handles the two cases it could not settle:
 * - `rejected`: the cookie held a token the API refused (expired, logged out elsewhere): delete it, tell the visitor.
 * - `isLoading` (the server could not reach the API): check the token now. Only a 401 logs out; a network
 *   error keeps the token (the next page load tries again).
 * Mount it once (client-components).
 */
export function useSession({ rejected = false }: { rejected?: boolean } = {}) {
    const { token, profile, isLoading, logout, login } = useAuth()
    const setAuthenticating = useAuthStore((s) => s.setAuthenticating)
    const { t, i18n } = useTranslation()
    const handled = useRef(false)

    const { data, error } = useQuery({
        queryKey: [Endpoints.myProfile, token ?? ""],
        queryFn: ({ signal }) => fetchCurrentUser(token!, { signal }),
        enabled: !!token && isLoading,
        retry: (count, err) => !(err instanceof ApiError && err.status === 401) && count < 2,
    })

    const expired = () => {
        logout()
        toast.info(t("session_expired"), {
            position: "top-center",
            rtl: i18n.dir() === "rtl"
        })
    }

    // Once per page load: the server's answer.
    useEffect(() => {
        if (handled.current) return
        handled.current = true
        if (rejected) {
            expired()
        }
        else if (profile) {
            new Visitor(profile) // remembers the user locally (what login() does)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        if (data) login({ profile: data.profile, email_verified: data.emailVerified })
    }, [data, login])

    useEffect(() => {
        if (!error) return
        if (error instanceof ApiError && error.status === 401) expired()
        else setAuthenticating(false) // not checked: logged out for this page load, the token is kept
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [error])
}
