"use client"
import { useQuery } from "@tanstack/react-query"
import { useAuth } from "@/components/shared/hooks"
import { Endpoints } from "@/shared/constants"
import { fetchBlockedUsers } from "./users-api"

/** The users the logged in user blocked. */
export const useBlockedUsers = () => {
    const { token } = useAuth()
    const { data, isPending, isError, refetch } = useQuery({
        queryKey: [Endpoints.blockedUsers],
        queryFn: (ctx) => fetchBlockedUsers({ ...ctx, token }),
        enabled: !!token,
    })
    return { blockedUsers: data ?? [], isLoading: isPending, isError, refetch }
}
