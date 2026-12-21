"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/components/shared/hooks/useAuth";
import { Endpoints } from "@/shared/constants";
import { fetchSelectorImages, SELECTOR_LIMIT } from "../image-selector-api";

/**
 * The search box state and the images found (the gallery of the API; the token lets admins see the others too).
 * Until the visitor searches, the newest images show; an empty search shows them again. Cached per search.
 */
export function useImageSearch() {
    const { token } = useAuth();
    const [text, setText] = useState("");
    const [query, setQuery] = useState("");

    const { data: images = [], isLoading, isError, refetch } = useQuery({
        queryKey: ["images", "selector", Endpoints.images({ query, limit: SELECTOR_LIMIT }), token ?? ""],
        queryFn: ({ signal }) => fetchSelectorImages(query, token, signal),
        staleTime: 60_000,
        retry: 0,
    });

    const search = () => setQuery(text.trim());

    return { text, setText, search, images, isLoading, isError, refetch };
}
