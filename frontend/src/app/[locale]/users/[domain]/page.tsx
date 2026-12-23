"use client"
import { useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"
import { useAuth } from "@/components/shared/hooks"
import { PublicProfileQuery } from "@/components/users"
import { Posts } from "@/components/posts"
import { LoginRequired } from "@/components/shared/login-required"
import { PathBar } from "@/components/shared/path-bar"
import { Button, Skeleton } from "@/components/shared/shadcn-ui"
import { ProfileTemplate } from "@/components/users"
import { MessagesModal } from "@/components/messages"
import { AppRoutes } from "@/shared/routes";
import type { ProfilePublicTypes } from "@/shared/types";

export default function ForeignProfilePage() {
    const { isLoading: loadingAuthentication, isAuthenticated, profile: visitor, emailVerified } = useAuth()
    const params = useParams()
    const router = useRouter()
    const domain = String(params.domain ?? "")
    const { profile, quote, isLoading, isError } = PublicProfileQuery(domain)
    const { t } = useTranslation()
    const [messagesTo, setMessagesTo] = useState<ProfilePublicTypes | null>(null)

    if (!isAuthenticated || loadingAuthentication || !visitor) return <LoginRequired />

    const isProfileOwner = !!profile && visitor.id === profile.id

    return (
        <main className="flex flex-col gap-2.5">
            {profile
                ? <>
                    <PathBar subPaths={[
                        { title: "Users", path: AppRoutes.users },
                        { title: profile.domain, path: AppRoutes.profile({ domain: profile.domain }) },
                    ]} />
                    <Posts
                        header={
                            <ProfileTemplate
                                profile={profile}
                                quote={quote}
                                isProfileOwner={isProfileOwner}
                                email_verified={emailVerified}
                                onSendMessage={setMessagesTo}
                                onBlocked={() => router.replace(AppRoutes.users)}
                            />
                        }
                        visitor={visitor}
                        profile={profile}
                        isProfileOwner={isProfileOwner}
                    />
                </>
                : <>
                    <PathBar subPaths={[{ title: "page_title", path: AppRoutes.users }, { title: domain, path: "" }]} />
                    {isLoading
                        ? <div role="status" aria-busy="true" className="flex flex-col gap-2.5">
                            <Skeleton className="h-60 w-full" />
                            <Skeleton className="h-28 w-full" />
                        </div>
                        : isError && <div className="flex flex-col items-center gap-3 rounded-lg border bg-card p-8 text-center text-card-foreground">
                            <p className="text-muted-foreground">{t("user_not_found")}</p>
                            <Button asChild variant="secondary"><Link href={AppRoutes.users}>{t("back_to_users")}</Link></Button>
                        </div>}
                </>}
            <MessagesModal open={!!messagesTo} onClose={() => setMessagesTo(null)} interlocutor={messagesTo} />
        </main>
    )
}
