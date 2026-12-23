"use client"
import { useQuotesStore } from "@/shared/store";
import { useAuth } from "@/components/shared/hooks"
import { Posts } from "@/components/posts"
import { LoginRequired } from "@/components/shared/login-required"
import { ProfileTemplate } from "@/components/users"

export default function AuthenticatedUserProfilePage() {
    const { profile, isLoading, isAuthenticated, emailVerified } = useAuth()
    const { profileQuote } = useQuotesStore()

    if (!isAuthenticated || isLoading) return <LoginRequired position="relative" />

    return (
        <main className="flex flex-col gap-2.5">
            {profile && (
                <Posts
                    header={
                        <ProfileTemplate
                            profile={profile}
                            isProfileOwner={true}
                            quote={profileQuote}
                            email_verified={emailVerified}
                        />
                    }
                    visitor={profile}
                    profile={profile}
                    isProfileOwner={true}
                />
            )}
        </main>
    )
}
