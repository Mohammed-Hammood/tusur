"use client"
import { useQuery } from "@tanstack/react-query"
import { useSentenceTranslationsStore } from "@/shared/store/sentenceTranslationsStore"
import type { TranslatorT } from "@/shared/types"
import { BROWSER_TRANSLATORS, fetchServerTranslators, translateWith } from "./translators-api"

const HOUR = 60 * 60 * 1000

type TextTranslationArgsT = {
    text: string
    from: string
    to: string
    provider: TranslatorT
    enabled: boolean
    /** Also keep the translation on the device (the lesson sentences). Long texts (quotes) are only cached in memory. Default: true. */
    persist?: boolean
}

/**
 * Translation of one text with the chosen translator, cached by React Query per
 * (translator, source language, target language, text): requested only while `enabled`, and never twice.
 * With `persist` it is also kept on the device (the sentence translations store) across reloads.
 */
export const useTextTranslation = ({ text, from, to, provider, enabled, persist = true }: TextTranslationArgsT) => {
    const deviceKey = [provider, from, to, text].join("|")
    return useQuery({
        queryKey: ["sentence-translation", provider, from, to, text],
        queryFn: async ({ signal }) => {
            const translation = await translateWith(provider, { text, from, to, signal })
            // also kept on the device: after a reload React Query starts from it (initialData) instead of asking again
            if (persist && translation) useSentenceTranslationsStore.getState().add(deviceKey, translation)
            return translation
        },
        // the browser only (localStorage): undefined on the server
        initialData: () => (persist ? useSentenceTranslationsStore.getState().find(deviceKey) : undefined),
        enabled,
        staleTime: Infinity,
        gcTime: 24 * HOUR,
        retry: 1,
    })
}

/** Translators that can be chosen: the free ones, plus the keyed ones that are configured on the server. */
export const useAvailableTranslators = () =>
    useQuery({
        queryKey: ["translators"],
        queryFn: ({ signal }) => fetchServerTranslators({ signal }).then((server) => [...BROWSER_TRANSLATORS, ...server]),
        staleTime: Infinity,
        placeholderData: BROWSER_TRANSLATORS,
    })
