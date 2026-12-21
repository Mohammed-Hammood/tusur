"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { Avatar, AvatarFallback, AvatarImage, Badge, Button, Card } from "@/components/shared/shadcn-ui"
import { AppRoutes } from "@/shared/routes";
import { ProfilePublicTypes } from "@/shared/types";

type Props = {
    user: ProfilePublicTypes
    /** The card of the logged-in user: a "You" badge. */
    isSelf?: boolean
}

const initials = (user: ProfilePublicTypes): string =>
    [user.first_name, user.last_name].filter(Boolean).map(name => name.charAt(0)).join("").toUpperCase()

/** Card of one user in the list of the users page. */
export function UserCard({ user, isSelf = false }: Props) {
    const { t } = useTranslation()
    const name = [user.first_name, user.last_name].filter(Boolean).join(" ") || user.domain
    const href = AppRoutes.profile({ domain: user.domain })

    return (
        <Card className="flex flex-col gap-3 bg-card p-4 transition-shadow hover:shadow-md text-card-foreground">
            <div className="flex items-center gap-3">
                <Link href={href} aria-label={name} className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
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

            <p className="line-clamp-3 min-h-[3.75rem] text-sm text-muted-foreground">
                {user.description || t("no_description")}
            </p>

            <div className="mt-auto">
                <Button asChild variant="outline" size="sm">
                    <Link href={href}>{t("view_profile")}</Link>
                </Button>
            </div>
        </Card>
    )
}
