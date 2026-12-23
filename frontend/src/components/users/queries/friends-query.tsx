"use client"
import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { useAuth } from "@/components/shared/hooks"
import { Endpoints } from "@/shared/constants"
import { useFriendsStore } from "@/shared/store"
import { fetchFriends } from "./users-api"

/** The query key of the friends list; mutations invalidate it to reload the list. */
export const FRIENDS_QUERY_KEY = [Endpoints.myFriends()]

/** Loads the friends of the logged in user and puts them in the friends store (the page filters them there). */
export const FriendsQuery = () => {
    const { token, isAuthenticated } = useAuth()
    const setFriends = useFriendsStore((state) => state.setFriends)

    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: FRIENDS_QUERY_KEY,
        queryFn: (ctx) => fetchFriends({ ...ctx, token }),
        enabled: !!token && isAuthenticated,
    })

    useEffect(() => {
        if (data) setFriends({ friends: data.friends, friends_count: data.friends.length })
    }, [data, setFriends])

    return { isLoading, isError, refetch }
}
