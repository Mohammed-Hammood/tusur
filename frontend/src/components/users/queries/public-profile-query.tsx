"use client"
import { useQuery } from "@tanstack/react-query"
import { useAuth } from "@/components/shared/hooks"
import { Endpoints } from "@/shared/constants";
import { fetchPublicProfile } from "./users-api"

/** Public profile (+ quote) of a user, cached per domain. */
export const PublicProfileQuery = (domain: string) => {
    const { token } = useAuth()
    const url = Endpoints.profileByHandle(domain)
    const { data, isPending, isError } = useQuery({
        queryKey: [url],
        queryFn: ctx => fetchPublicProfile({ ...ctx, token }),
        enabled: !!token && !!domain,
    })
    return { profile: data?.publicProfile ?? null, quote: data?.quote ?? null, isLoading: isPending, isError }
}
