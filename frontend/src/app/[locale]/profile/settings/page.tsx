"use client"
import { useAuth } from "@/components/shared/hooks"
import { LoginRequired } from "@/components/shared/login-required"
import { PathBar } from "@/components/shared/path-bar"
import { AccountSettings } from "@/components/users/account-settings"
import { AppRoutes } from "@/shared/routes"

/** The account settings of the logged in user (names, address, email, password, deletion). */
export default function ProfileSettingsPage() {
    const { profile, isLoading, isAuthenticated, emailVerified } = useAuth()

    if (!isAuthenticated || isLoading || !profile) return <LoginRequired position="relative" />

    return (
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title: "my_profile", path: AppRoutes.myProfile }, { title: "profile_settings", path: "" }]} />
            <AccountSettings profile={profile} emailVerified={emailVerified} />
        </main>
    )
}
