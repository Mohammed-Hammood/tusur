"use client"
import { useState, type ReactNode } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"
import { toast } from "react-toastify"
import {
    RiAlertLine,
    RiAtLine,
    RiForbidLine,
    RiKey2Line,
    RiLinksLine,
    RiMailLine,
    RiUserLine,
} from "react-icons/ri"
import { Badge, Button, Card } from "@/components/shared/shadcn-ui"
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes"
import type { ProfileTypes } from "@/shared/types"
import { cn } from "@/shared/lib"
import { GeneralForm } from "./general-form"
import { AddressForm } from "./address-form"
import { EmailForm } from "./email-form"
import { EmailVerificationForm } from "./email-verification-form"
import { PasswordForm } from "./password-form"
import { BlockedUsersList } from "./blocked-users-list"
import { DeleteAccountForm } from "./delete-account-form"

type SectionT = { id: string; title: string; icon: ReactNode }

/** One part of the settings: a card with a title (the side menu links to its id). */
function Section({ id, title, icon, description, danger, children }: SectionT & { description?: string; danger?: boolean; children: ReactNode }) {
    return (
        <Card id={id} className={cn("scroll-mt-20 flex flex-col gap-4 bg-card p-4 text-card-foreground", danger && "border-destructive/60")}>
            <div className="flex flex-col gap-1">
                <h2 className={cn("flex items-center gap-2 text-lg font-semibold", danger && "text-destructive")}>
                    {icon} {title}
                </h2>
                {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </div>
            {children}
        </Card>
    )
}

/**
 * The account settings of the logged in user, on one page (/profile/settings): names and bio, the address of the
 * profile, the email, the password, the blocked users and the deletion of the account. Private things (the email) are shown only here.
 * Texts live in users.json.
 */
export function AccountSettings({ profile, emailVerified }: { profile: ProfileTypes; emailVerified: boolean }) {
    const { t, i18n } = useTranslation("users")
    const router = useRouter()
    // a new key resets the password form after "Done"
    const [passwordKey, setPasswordKey] = useState(0)
    const saved = () => toast.success(t("settings_saved"), { position: "top-center", rtl: i18n.dir() === "rtl" })

    const sections: SectionT[] = [
        { id: "general", title: t("profile_general"), icon: <RiUserLine aria-hidden /> },
        { id: "address", title: t("profile_url"), icon: <RiLinksLine aria-hidden /> },
        { id: "email", title: t("email"), icon: <RiMailLine aria-hidden /> },
        { id: "password", title: t("change_password"), icon: <RiKey2Line aria-hidden /> },
        { id: "blocked", title: t("blocked_users"), icon: <RiForbidLine aria-hidden /> },
        { id: "delete", title: t("delete_account"), icon: <RiAlertLine aria-hidden /> },
    ]
    const [general, address, email, password, blocked, remove] = sections

    return (
        <SideLayout>
            <SideColumn>
                <SideCard className="gap-1">
                    <h1 className="text-2xl font-bold tracking-tight">{t("profile_settings")}</h1>
                    <p className="text-sm text-muted-foreground">{t("settings_page_description")}</p>
                </SideCard>
                <SideCard>
                    <nav aria-label={t("profile_settings")} className="flex flex-col gap-1">
                        {sections.map((section) => (
                            <a
                                key={section.id}
                                href={`#${section.id}`}
                                className={cn(
                                    "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                                    section.id === "delete" && "text-destructive"
                                )}
                            >
                                {section.icon} {section.title}
                            </a>
                        ))}
                    </nav>
                    <Button asChild variant="outline" className="gap-2">
                        <Link href={AppRoutes.myProfile}><RiAtLine aria-hidden /> {t("back_to_profile")}</Link>
                    </Button>
                </SideCard>
            </SideColumn>

            <section className="mx-auto flex w-full min-w-0 max-w-[900px] flex-col gap-3">
                <Section {...general}>
                    <GeneralForm profile={profile} onClose={saved} />
                </Section>

                <Section {...address} description={t("settings_address_description")}>
                    <AddressForm profile={profile} onClose={saved} />
                </Section>

                <Section {...email} description={t("settings_email_description")}>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span dir="ltr" className="font-medium">{profile.user.email}</span>
                        {emailVerified
                            ? <Badge variant="secondary">{t("email_verified")}</Badge>
                            : <Badge variant="destructive">{t("email_not_verified")}</Badge>}
                    </div>
                    {!emailVerified && <EmailVerificationForm email={profile.user.email} />}
                    <EmailForm profile={profile} onClose={saved} />
                </Section>

                <Section {...password}>
                    <PasswordForm key={passwordKey} onClose={() => setPasswordKey((key) => key + 1)} />
                </Section>

                <Section {...blocked} description={t("blocked_users_description")}>
                    <BlockedUsersList />
                </Section>

                <Section {...remove} danger>
                    {/* deleted: the user is logged out by the form; back to the home page */}
                    <DeleteAccountForm onClose={() => router.replace("/")} />
                </Section>
            </section>
        </SideLayout>
    )
}
