"use client"
import { useEffect } from "react"
import { useTranslation } from "react-i18next"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { RiThumbUpFill, RiThumbUpLine } from "react-icons/ri"
import { useApiErrorHandler } from "@/components/shared/hooks/useApiErrorHandler"
import { useAuth } from "@/components/shared/hooks/useAuth"
import { languageDir, toLanguageCode } from "@/components/shared/language-select/languages"
import { Endpoints } from "@/shared/constants"
import { authorNameIn } from "@/shared/lib/author-name"
import { cn } from "@/shared/lib/cn"
import { useQuoteLikesStore } from "@/shared/store/quoteLikesStore"
import type { QuoteTypes } from "@/shared/types"
import { fetchRandomQuote, setQuoteLike } from "./random-quote-api"

/**
 * A random quote in the language of the interface (written in it, or translated to it), with a like button.
 * One quote per visit and language; nothing is shown when there is no quote in that language.
 * Signed in: the API keeps the like. Not signed in: it is remembered on this device, as on the quotes page.
 */
export function RandomQuote({ className }: { className?: string }) {
    const { t, i18n } = useTranslation("common")
    const language = toLanguageCode(i18n.language) ?? "en"
    const { token, profile } = useAuth()
    const handleError = useApiErrorHandler()
    const queryClient = useQueryClient()

    const url = Endpoints.quotesRandom({ language, with_translations: true })
    const queryKey = token ? [url, token] : [url]
    const { data: quote } = useQuery({
        queryKey,
        queryFn: fetchRandomQuote,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        retry: 0,
    })

    // the likes kept on this device (nothing is rendered before the quote is loaded, in the browser)
    const deviceLikes = useQuoteLikesStore(state => state.likedQuotes)
    const setDeviceLike = useQuoteLikesStore(state => state.setLiked)
    const loadDeviceData = useQuoteLikesStore(state => state.load)
    useEffect(() => { loadDeviceData() }, [loadDeviceData])

    const patchQuote = (patch: Partial<QuoteTypes>) =>
        queryClient.setQueryData<QuoteTypes>(queryKey, (old) => old && { ...old, ...patch })

    const { mutate: saveLike } = useMutation({
        mutationKey: ["random-quote", "like"],
        mutationFn: (vars: { quote: QuoteTypes; like: boolean }) => setQuoteLike({ quoteId: vars.quote.id, like: vars.like }, token),
        retry: 0,
        onSuccess: ({ liked, likes_count }) => patchQuote({ liked, likes_count }),
        onError: (error, vars) => {
            patchQuote({ liked: vars.quote.liked, likes_count: vars.quote.likes_count })
            handleError(error)
        },
    })

    if (!quote) return null

    const shown = quote.language === language
        ? quote.quote
        : quote.translations?.find((item) => item.language === language)?.text
    if (!shown) return null

    const liked = profile ? !!quote.liked : deviceLikes.includes(quote.id)
    const author = authorNameIn(quote.author, language)

    const toggleLike = (): void => {
        const like = !liked
        if (!profile) {
            setDeviceLike(quote.id, like)
            return
        }
        patchQuote({ liked: like, likes_count: Math.max(0, (quote.likes_count ?? 0) + (like ? 1 : -1)) })
        saveLike({ quote, like })
    }

    const label = t(liked ? "random_quote_unlike" : "random_quote_like")

    return (
        <figure aria-label={t("random_quote_title")} className={cn("flex flex-col items-center gap-3 text-center", className)}>
            <blockquote
                dir={languageDir(language)}
                lang={language}
                title={shown}
                className="line-clamp-5 max-w-3xl whitespace-pre-line wrap-break-word text-base leading-relaxed opacity-90"
            >
                {shown}
            </blockquote>
            <div className="flex flex-wrap items-center justify-center gap-3">
                {author && <figcaption className="text-xs opacity-70">— {author}</figcaption>}
                <button
                    type="button"
                    onClick={toggleLike}
                    aria-pressed={liked}
                    aria-label={label}
                    title={label}
                    className={cn(
                        "flex items-center gap-1.5 rounded-full border border-current bg-transparent px-3 py-1 text-xs text-inherit transition",
                        "opacity-70 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                        liked && "opacity-100",
                    )}
                >
                    {liked ? <RiThumbUpFill aria-hidden className="size-4" /> : <RiThumbUpLine aria-hidden className="size-4" />}
                    {(quote.likes_count ?? 0) > 0 && <span className="tabular-nums">{quote.likes_count}</span>}
                </button>
            </div>
        </figure>
    )
}
