"use client"
import { useAuth } from "@/components/shared/hooks";
import { Endpoints } from "@/shared/constants";
import { DefaultVisitorsFilters } from "../constants"
import { VisitorsFiltersTypes } from "@/shared/types";
import { fetchVisitors, fetchVisitorsSummary } from "./visitors-api";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react"

/** The categories of the filters, as the API names them. */
const KINDS: Record<string, string> = { all: "all", is_admin: "admins", is_anonymous: "anonymous", is_authenticated: "users" }

export const VisitorsQuery = () => {
    const { token, isAdmin } = useAuth()
    const [filters, setFilters] = useState<VisitorsFiltersTypes>(DefaultVisitorsFilters)
    const url = Endpoints.adminVisitors({
        query: filters.query,
        kind: KINDS[filters.category] ?? "all",
        order: filters.order === "id" ? "oldest" : "newest",
        page: filters.page,
        limit: filters.limit,
        country: filters.country,
        device: filters.device,
    })
    // the countries and devices of the filters, with their counts (same search and kind)
    const summaryUrl = Endpoints.adminVisitorsSummary({ query: filters.query, kind: KINDS[filters.category] ?? "all" })
    const summary = useQuery({
        queryKey: [summaryUrl],
        queryFn: (ctx) => fetchVisitorsSummary({ ...ctx, token }),
        enabled: isAdmin,
    })

    const { data, isLoading, isFetching, refetch } = useQuery({
        queryKey: [url],
        queryFn: (ctx) => fetchVisitors({ ...ctx, token }),
        initialData: {
            visitors: [],
            visitors_count: 0,
            total_visitors_without_filters: 0,
        },
        enabled: isAdmin,
    })
    const resetFilters = () => setFilters(DefaultVisitorsFilters)

    return {
        ...data,
        isLoading: data.visitors_count === 0 ? isFetching : isLoading,
        summary: summary.data,
        filters,
        refetch: () => { void summary.refetch(); return refetch() },
        setFilters,
        resetFilters,
    }
}