"use client"
import { useState } from "react";
import { Endpoints } from "@/shared/constants";
import { DefaultUsersFilters } from "../constants";
import { UsersFiltersTypes } from "@/shared/types";
import { useQuery } from "@tanstack/react-query";
import { fetchUsers } from "./users-api";
import { useAuth } from "@/components/shared/hooks";


export const UsersQuery = () => {
    const { token } = useAuth()
    const [filters, setFilters] = useState<UsersFiltersTypes>(DefaultUsersFilters);
    // the filters keep their old values ("id" / "-id"); the API names the order "oldest" / "newest"
    const url = Endpoints.profiles({ query: filters.query, order: filters.order === "-id" ? "newest" : "oldest", page: filters.page, limit: filters.limit, show: filters.show })

    const { isLoading, data, isFetching, isError, refetch } = useQuery({
        queryKey: [url],
        queryFn: (data) => fetchUsers({ ...data, token }),
        enabled: !!token,
        initialData: {
            profiles: [],
            profiles_count: 0,
        }
    })

    const resetFilters = () => setFilters(DefaultUsersFilters)

    return {
        users: data.profiles,
        users_count: data.profiles_count,
        isLoading: data.profiles_count === 0 ? isFetching : isLoading,
        isError,
        filters,
        setFilters,
        resetFilters,
        refetch,
    }
}