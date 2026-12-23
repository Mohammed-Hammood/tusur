"use client"
import { AppHeading } from "@/components/shared/app-heading";
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useAuth } from "@/components/shared/hooks"
import { LoginRequired } from "@/components/shared/login-required"
import { Pagination } from "@/components/shared/pagination"
import { PathBar } from "@/components/shared/path-bar"
import { Button } from "@/components/shared/shadcn-ui"
import { UsersQuery, UserCard, UsersFilters, UsersListSkeleton } from "@/components/users"
import { MessagesModal } from "@/components/messages"
import { ProfilePublicTypes } from "@/shared/types";
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"

export default function UsersPage() {
    const { isLoading: loadingAuthentication, isAuthenticated, profile, isAdmin } = useAuth()
    const { filters, setFilters, resetFilters, users, users_count, isLoading, isError, refetch } = UsersQuery()
    const [messagesModal, setMessagesModal] = useState<ProfilePublicTypes | null>(null)
    const { limit, page } = filters
    const { t } = useTranslation()

    if (!isAuthenticated || loadingAuthentication) return (<LoginRequired />)

    const pagination = (
        <Pagination
            page={page}
            setPage={(page: number) => setFilters({ ...filters, page })}
            limit={limit}
            totalCount={users_count}
            queryset={users}
            disabled={isLoading}
        />
    )

    return (<>
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title: "page_title", path: "" }]} />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="users">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                    </SideCard>
                    <UsersFilters
                        filters={filters}
                        setFilters={setFilters}
                        resetFilters={resetFilters}
                        usersCount={users_count}
                        disabled={isLoading}
                    />
                </SideColumn>

                <section className="flex w-full min-w-0 flex-1 flex-col gap-3">
                    {users_count > limit && pagination}

                    {isLoading
                        ? <UsersListSkeleton count={Math.min(limit, 6)} />
                        : isError
                            ? <div className="flex flex-col items-center gap-3 rounded-lg border bg-card text-card-foreground p-8 text-center">
                                <p className="font-medium">{t("error_title")}</p>
                                <p className="text-sm text-muted-foreground">{t("error_hint")}</p>
                                <Button variant="secondary" onClick={() => refetch()}>{t("retry")}</Button>
                            </div>
                            : users.length === 0
                                ? <div className="flex flex-col items-center gap-3 rounded-lg border bg-card text-card-foreground p-8 text-center">
                                    <p className="font-medium">{t("empty_title")}</p>
                                    <p className="text-sm text-muted-foreground">{t("empty_hint")}</p>
                                    <Button variant="secondary" onClick={resetFilters}>{t("reset_filters")}</Button>
                                </div>
                                : <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3">
                                    {users.map(user => (
                                        <UserCard
                                            key={user.id}
                                            user={user}
                                            isSelf={profile?.id === user.id}
                                            isAdmin={isAdmin}
                                            onMessage={profile ? setMessagesModal : undefined}
                                        />
                                    ))}
                                </div>}

                    {!isLoading && users_count > limit && users.length >= 5 && pagination}
                </section>
            </SideLayout>
        </main>
        <MessagesModal open={!!messagesModal} onClose={() => setMessagesModal(null)} interlocutor={messagesModal} />
    </>)
}
