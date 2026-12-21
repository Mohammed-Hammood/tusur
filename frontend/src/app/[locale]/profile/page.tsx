"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiSettings3Line } from "react-icons/ri"
import { ProfileArticles } from "@/components/articles"
import { useAuth } from "@/components/shared/hooks"
import { LoginRequired } from "@/components/shared/login-required"
import { Button } from "@/components/shared/shadcn-ui"
import { ProfileTemplate } from "@/components/users"
import { AppRoutes } from "@/shared/routes"

/** The logged in user's profile: the profile card, then their articles (drafts too) with the filters. */
export default function AuthenticatedUserProfilePage() {
    const { profile, isLoading, isAuthenticated } = useAuth()
    const { t } = useTranslation("users")

    if (!isAuthenticated || isLoading) return <LoginRequired position="relative" />

    return (
        <main className="flex flex-col gap-2.5">
            {profile && (
                <ProfileArticles
                    handle={profile.domain}
                    isProfileOwner={true}
                    header={<ProfileTemplate profile={profile} isProfileOwner={true} />}
                    actions={
                        // names, address, email, password, deletion: the settings page
                        <Button asChild variant="outline" className="gap-2">
                            <Link href={AppRoutes.profileSettings}>
                                <RiSettings3Line aria-hidden /> {t("profile_settings")}
                            </Link>
                        </Button>
                    }
                />
            )}
        </main>
    )
}
