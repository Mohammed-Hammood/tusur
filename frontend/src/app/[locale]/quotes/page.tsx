"use client"
import { AppHeading } from "@/components/shared/app-heading";
import { Suspense, useEffect, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useTranslation } from "react-i18next"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { useQuotesQuery } from "@/components/quotes"
import { QuoteCard, QuotesFilters, QuotesListSkeleton, QuotesSettings, AddEditQuoteModal, saveProfileQuote, type QuotesResponse } from "@/components/quotes"
import { useQuotesSettingsStore } from "@/components/quotes/store"
import { ImageMagnifier } from "@/components/shared/images-magnifier"
import { SocialShareModal } from "@/components/shared/modals"
import { Pagination } from "@/components/shared/pagination"
import { setQuoteLike } from "@/components/shared/random-quote"
import { PathBar } from "@/components/shared/path-bar"
import { Button } from "@/components/shared/shadcn-ui"
import { AppRoutes } from "@/shared/routes";
import { useQuoteLikesStore, useQuotesStore } from "@/shared/store";
import type { ImageTypes, ProfileTypes, QuoteTypes, ShareLinkTypes } from "@/shared/types";
import { SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"
import { toLanguageCode } from "@/components/shared/language-select"

/** useSearchParams needs a Suspense boundary (the page is otherwise rendered statically). */
export default function QuotesPageRoute() {
    return (
        <Suspense>
            <QuotesPage />
        </Suspense>
    )
}

function QuotesPage() {
    // `/quotes?query=...` (a quote opened from the favorites) starts with that search
    const searchParams = useSearchParams()
    const urlQuery = searchParams.get("query") ?? ""
    const { filters, setFilters, resetFilters, quotes_count, quotes, isLoading, queryKey } = useQuotesQuery(urlQuery)
    const router = useRouter()
    const pathname = usePathname()
    // once the search changes (a new search, a reset), the address no longer carries the old one
    useEffect(() => {
        if (urlQuery && filters.query !== urlQuery.trim().slice(0, 500)) router.replace(pathname, { scroll: false })
    }, [urlQuery, filters.query, router, pathname])
    const { limit, page } = filters
    const { t, i18n } = useTranslation()
    // a quote is shown in the filtered language, or in the site's language, when it has a translation in it
    const preferredLanguage = filters.language !== "all" ? filters.language : (toLanguageCode(i18n.language) ?? "en")
    const { token, profile, emailVerified, isAdmin, login } = useAuth()
    const handleError = useApiErrorHandler()
    const queryClient = useQueryClient()
    const { setProfileQuote } = useQuotesStore()
    // the saved settings (translator) and likes exist only in the browser
    const loadSettings = useQuotesSettingsStore(state => state.load)
    const loadLikes = useQuoteLikesStore(state => state.load)
    useEffect(() => { loadSettings(); loadLikes() }, [loadSettings, loadLikes])

    const [addQuoteModal, setAddQuoteModal] = useState<boolean>(false)
    const [editQuote, setEditQuote] = useState<QuoteTypes | null>(null)
    const [shareLinkModal, setShareLinkModal] = useState<ShareLinkTypes | null>(null)
    const [activeImage, setActiveImage] = useState<ImageTypes | null>(null)

    // Not signed in: the likes are only remembered on this device. Signed in: the API keeps them (`quote.liked`).
    const deviceLikes = useQuoteLikesStore(state => state.likedQuotes)
    const setDeviceLike = useQuoteLikesStore(state => state.setLiked)
    const isLiked = (quote: QuoteTypes) => (profile ? !!quote.liked : deviceLikes.includes(quote.id))

    /** Changes one quote of the list on screen (the like is shown at once). */
    const patchQuote = (id: number, patch: Partial<QuoteTypes>) =>
        queryClient.setQueryData<QuotesResponse>(queryKey, (old) =>
            old && { ...old, quotes: old.quotes.map((q) => (q.id === id ? { ...q, ...patch } : q)) })

    const { mutate: saveLike } = useMutation({
        mutationKey: ["quotes", "like"],
        mutationFn: (vars: { quote: QuoteTypes; like: boolean }) => setQuoteLike({ quoteId: vars.quote.id, like: vars.like }, token),
        retry: 0,
        onSuccess: ({ liked, likes_count }, { quote }) => patchQuote(quote.id, { liked, likes_count }),
        onError: (error, { quote }) => {
            patchQuote(quote.id, { liked: quote.liked, likes_count: quote.likes_count })
            handleError(error)
        },
    })

    const { mutate: savePin } = useMutation({
        mutationKey: ["quotes", "pin"],
        mutationFn: (vars: { quoteId: number | null; previous: ProfileTypes }) => saveProfileQuote(vars.quoteId, token),
        retry: 0,
        onSuccess: ({ profile: saved, emailVerified: verified }) => login({ profile: saved, email_verified: verified }),
        onError: (error, { previous }) => {
            login({ profile: previous, email_verified: emailVerified })
            handleError(error)
        },
    })

    const pinToProfile = (quote: QuoteTypes): void => {
        if (!profile) return
        const unpin = quote.id === profile.quote_id
        login({ profile: { ...profile, quote_id: unpin ? 0 : quote.id }, email_verified: emailVerified })
        savePin({ quoteId: unpin ? null : quote.id, previous: profile })
        setProfileQuote({ quote })
    }

    const likeToggle = (quote: QuoteTypes): void => {
        const like = !isLiked(quote)
        if (!profile) {
            setDeviceLike(quote.id, like)
            return
        }
        patchQuote(quote.id, { liked: like, likes_count: Math.max(0, (quote.likes_count ?? 0) + (like ? 1 : -1)) })
        saveLike({ quote, like })
    }

    const shareQuote = (quote: QuoteTypes): void =>
        setShareLinkModal({
            path: AppRoutes.quotes,
            title: `${quote.quote}\n${t("author")}: ${[quote.author.first_name, quote.author.last_name].filter(Boolean).join(" ")}`,
            image: quote.image?.cdn || "",
        })

    const pagination = (
        <Pagination
            queryset={quotes}
            limit={limit}
            page={page}
            setPage={(page: number) => setFilters({ ...filters, page })}
            totalCount={quotes_count}
            disabled={isLoading}
        />
    )

    return (<>
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title: "page_title", path: "" }]} />

            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="quote">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                    </SideCard>
                    <QuotesFilters
                        filters={filters}
                        setFilters={setFilters}
                        resetFilters={resetFilters}
                        quotesCount={quotes_count}
                        disabled={isLoading}
                        onAdd={isAdmin ? () => setAddQuoteModal(true) : undefined}
                    />
                    <QuotesSettings />
                </SideColumn>

                <section className="mx-auto flex w-full max-w-[900px] flex-col gap-3 min-w-0 w-full">
                    {quotes_count > limit && pagination}

                    {isLoading
                        ? <QuotesListSkeleton count={Math.min(limit, 5)} />
                        : quotes.length === 0
                            ? <div className="flex flex-col items-center gap-3 rounded-lg border bg-card text-card-foreground p-8 text-center">
                                <p className="text-muted-foreground">{t("no_quotes")}</p>
                                <Button variant="secondary" onClick={resetFilters}>{t("reset_filters")}</Button>
                            </div>
                            : <div className="flex flex-col gap-3">
                                {quotes.map(quote => (
                                    <QuoteCard
                                        key={quote.id}
                                        quote={quote}
                                        preferredLanguage={preferredLanguage}
                                        liked={isLiked(quote)}
                                        pinnedId={profile?.quote_id}
                                        isSignedIn={!!profile}
                                        isAdmin={isAdmin}
                                        onLike={likeToggle}
                                        onPin={pinToProfile}
                                        onShare={shareQuote}
                                        onEdit={setEditQuote}
                                        onAuthorClick={author => setFilters({ ...filters, author_id: author.id, author_name: author.name, page: 1 })}
                                        onCategoryClick={category => setFilters({ ...filters, category, page: 1 })}
                                        onImageClick={setActiveImage}
                                    />
                                ))}
                            </div>}

                    {!isLoading && quotes_count > limit && quotes.length >= 6 && pagination}
                </section>
            </SideLayout>
        </main>

        <SocialShareModal open={!!shareLinkModal} onClose={() => setShareLinkModal(null)} item={shareLinkModal} />
        <AddEditQuoteModal open={addQuoteModal} onClose={() => setAddQuoteModal(false)} />
        <AddEditQuoteModal open={!!editQuote} onClose={() => setEditQuote(null)} quote={editQuote} />
        <ImageMagnifier activeImage={activeImage} setActiveImage={setActiveImage} />
    </>)
}