"use client"
import { useState } from "react";
import { Endpoints } from "@/shared/constants";
import { DefaultMoviesFilters } from "../constants";
import { useQuery } from "@tanstack/react-query";
import { fetchMovies as queryFn } from "./movies-api";
import { MoviesFiltersTypes, MovieTypes } from "@/shared/types";


type DataT = {
    movies: MovieTypes[]
    movies_count: number
}

export const MoviesQuery = () => {
    const [filters, setFilters] = useState<MoviesFiltersTypes>(DefaultMoviesFilters);
    const url = Endpoints.moviesList(filters);

    const { data, isLoading, isFetching, isError, refetch } = useQuery<any, any, DataT, string[]>({
        queryFn,
        queryKey: [url],
        initialData: {
            movies: [],
            movies_count: 0
        }
    })

    const resetFilters = () => setFilters(DefaultMoviesFilters)

    return {
        ...data,
        isError,
        refetch,
        isLoading: data.movies.length === 0 ? isFetching : isLoading,
        setFilters,
        resetFilters,
        filters,
    }
}