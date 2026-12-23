"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiChat1Line, RiUserFollowLine } from "react-icons/ri"
import { Avatar, AvatarFallback, AvatarImage, Badge, Button, Card } from "@/components/shared/shadcn-ui"
import { AppRoutes } from "@/shared/routes";
import { ProfilePublicTypes } from "@/shared/types";
import { FriendButton } from "../friend-button";

type Props = {
    user: ProfilePublicTypes
    /** The card of the logged-in user: no "message" button, a "You" badge instead. */
    isSelf?: boolean
    /** Admins also see the (not ready yet) follow button. */
    isAdmin?: boolean
    onMessage?: (user: ProfilePublicTypes) => void
}

const initials = (user: ProfilePublicTypes): string =>
    [user.first_name, user.last_name].filter(Boolean).map(name => name.charAt(0)).join("").toUpperCase()

/** Card of one user in the list of the users page. */
export function UserCard({ user, isSelf = false, isAdmin = false, onMessage }: Props) {
    const { t } = useTranslation()
    const name = [user.first_name, user.last_name].filter(Boolean).join(" ") || user.domain
    const href = AppRoutes.profile({ domain: user.domain })

    return (
        <Card className="flex flex-col gap-3 bg-card p-4 transition-shadow hover:shadow-md text-card-foreground">
            <div className="flex items-center gap-3">
                <Link href={href} aria-label={name} className="shrink-0 rounded-full focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
                    <Avatar className="size-14">
                        <AvatarImage src={user.image?.cdn} alt="" className="object-cover" />
                        <AvatarFallback>{initials(user)}</AvatarFallback>
                    </Avatar>
                </Link>
                <div className="min-w-0 flex-1">
                    <Link href={href} title={name} className="block truncate font-semibold leading-tight hover:underline">
                        {name}
                    </Link>
                    <p dir="ltr" className="truncate text-start text-xs text-muted-foreground">@{user.domain}</p>
                </div>
                {isSelf && <Badge variant="secondary">{t("you")}</Badge>}
            </div>

            <p className="line-clamp-3 min-h-15 text-sm text-muted-foreground">
                {user.description || t("no_description")}
            </p>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                <Button asChild variant="outline" size="sm">
                    <Link href={href}>{t("view_profile")}</Link>
                </Button>
                {/* wraps too: on a narrow card the buttons go to the next line instead of out of the card */}
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    {isAdmin && !isSelf && (
                        <Button type="button" variant="ghost" size="sm" disabled title={t("coming_soon")} className="gap-1.5">
                            <RiUserFollowLine aria-hidden /> {t("follow")}
                        </Button>
                    )}
                    {!isSelf && user.friendship && <FriendButton handle={user.domain} friendship={user.friendship} />}
                    {!isSelf && onMessage && (
                        <Button type="button" size="sm" className="gap-1.5" onClick={() => onMessage(user)} title={t("send_message")}>
                            <RiChat1Line aria-hidden /> {t("send_message")}
                        </Button>
                    )}
                </div>
            </div>
        </Card>
    )
}
