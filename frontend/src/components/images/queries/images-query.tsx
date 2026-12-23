"use client"
import { useCallback, useState } from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { Endpoints } from "@/shared/constants";
import { useAuth } from "@/components/shared/hooks";
import { DefaultImagesFilters } from "../constants"
import { ImagesFiltersTypes } from "@/shared/types";
import { fetchImages as queryFn } from "./images-api"

/**
 * The images of the Images app for the filters. Visitors share the list prefetched on the server; admins ask with their
 * token (they also see the images that are not in the gallery). The previous page stays while the next loads.
 */
export const ImagesQuery = () => {
    const [filters, setFilters] = useState<ImagesFiltersTypes>(DefaultImagesFilters)
    const { token, isAdmin } = useAuth()
    // only admins search Unsplash and Pixabay: after a logout the gallery goes back to the site's images
    const effective = isAdmin || filters.provider === "site" ? filters : { ...filters, provider: "site" as const }
    const url = Endpoints.images(effective)

    const { isPending, isPlaceholderData, data } = useQuery({
        queryKey: isAdmin && token ? [url, token] : [url],
        queryFn,
        placeholderData: keepPreviousData,
    })

    const resetFilters = useCallback(() => setFilters(DefaultImagesFilters), [])

    return {
        images: data?.images ?? [],
        images_count: data?.images_count ?? 0,
        filters: effective,
        isLoading: isPending || isPlaceholderData,
        setFilters,
        resetFilters,
    }
}
