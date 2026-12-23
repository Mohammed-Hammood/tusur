"use client"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { Search } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { useAuth } from "@/components/shared/hooks"
import { Input } from "@/components/shared/shadcn-ui"
import { ProfilePhotoElement } from "@/components/shared/elements/profile-photo-element"
import { cn } from "@/shared/lib"
import type { ProfilePublicTypes } from "@/shared/types"
import { fetchPeopleFriends, searchPeople } from "./people-api"

type Props = {
    /** The user that was picked. */
    onSelect: (person: ProfilePublicTypes) => void
    /** While nothing is typed, lists the friends of the user (to pick one with a click). */
    withFriends?: boolean
    className?: string
}

const MIN_LENGTH = 2

/** Finds a user by name or handle (messages: to chat with, 3X: to invite). The logged in user is never listed. */
export function PeopleSearch({ onSelect, withFriends = false, className }: Props) {
    const { t } = useTranslation("common")
    const { token, profile } = useAuth()
    const [text, setText] = useState("")
    const [query, setQuery] = useState("")

    // asks the API when the visitor stops typing, not on every key
    useEffect(() => {
        const timer = setTimeout(() => setQuery(text.trim()), 350)
        return () => clearTimeout(timer)
    }, [text])

    const searching = query.length >= MIN_LENGTH
    const { data: found = [], isFetching } = useQuery({
        queryKey: ["people-search", query],
        queryFn: ({ signal }) => searchPeople(query, token, signal),
        enabled: searching && !!token,
        staleTime: 60_000,
    })
    const { data: friends = [] } = useQuery({
        queryKey: ["people-friends"],
        queryFn: ({ signal }) => fetchPeopleFriends(token, signal),
        enabled: withFriends && !searching && !!token,
        staleTime: 60_000,
    })

    const listed = (searching ? found : friends).filter((person) => person.id !== profile?.id)
    const showList = searching || (withFriends && friends.length > 0)

    return (
        <div className={cn("flex flex-col gap-1", className)}>
            <label className="relative">
                <span className="sr-only">{t("search_people")}</span>
                <Search className="pointer-events-none absolute inset-s-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <Input
                    type="search"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={t("search_people")}
                    className="bg-card ps-8"
                />
            </label>
            {showList && (
                <>
                    {!searching && <span className="px-1.5 pt-1 text-xs font-semibold text-muted-foreground">{t("people_friends")}</span>}
                    <ul className="flex flex-col gap-0.5" aria-busy={isFetching}>
                        {listed.map((person) => (
                            <li key={person.id}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setText("")
                                        onSelect(person)
                                    }}
                                    className="flex w-full items-center gap-3 rounded-md p-1.5 text-start hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <ProfilePhotoElement profile={person} height="30px" width="30px" />
                                    <span className="flex min-w-0 flex-col">
                                        <span className="truncate font-medium">
                                            {person.first_name} {person.last_name}
                                        </span>
                                        <span className="truncate text-xs text-muted-foreground">@{person.domain}</span>
                                    </span>
                                </button>
                            </li>
                        ))}
                        {searching && !isFetching && listed.length === 0 && (
                            <li className="p-1.5 text-center text-sm text-muted-foreground">{t("no_people_found")}</li>
                        )}
                    </ul>
                </>
            )}
        </div>
    )
}
