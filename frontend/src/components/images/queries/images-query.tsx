"use client"
import { useCallback, useState } from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { Endpoints } from "@/shared/constants";
import { useAuth } from "@/components/shared/hooks";
import { DefaultImagesFilters } from "../constants"
import { ImagesFiltersTypes } from "@/shared/types";
import { fetchImages as queryFn } from "./images-api"

/**
 * The images of the Images app for the filters. Visitors share the list prefetched on the server; logged in users ask
 * with their token (they also see their own images that are not in the gallery; admins see every image). The previous page stays while the next loads.
 */
export const ImagesQuery = () => {
    const [filters, setFilters] = useState<ImagesFiltersTypes>(DefaultImagesFilters)
    const { token } = useAuth()
    const url = Endpoints.images(filters)

    const { isPending, isPlaceholderData, data } = useQuery({
        queryKey: token ? [url, token] : [url],
        queryFn,
        placeholderData: keepPreviousData,
    })

    const resetFilters = useCallback(() => setFilters(DefaultImagesFilters), [])

    return {
        images: data?.images ?? [],
        images_count: data?.images_count ?? 0,
        filters,
        isLoading: isPending || isPlaceholderData,
        setFilters,
        resetFilters,
    }
}
