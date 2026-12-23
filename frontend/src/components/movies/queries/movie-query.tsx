"use client";
import { MovieTypes } from "@/shared/types";
import { Endpoints } from "@/shared/constants";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchMovie as queryFn, fetchMovieSuggestions } from "./movies-api";


const fetchSuggestedMovies = async (setSuggestedMoves: (value: MovieTypes[]) => void, movie_id: string) => {
    try {
        setSuggestedMoves(await fetchMovieSuggestions(Endpoints.movie_suggestions({ movie_id })))
    } catch {
        // the row of similar movies is optional: keep it empty
    }
}


export const MovieQuery = () => {
    const { movie_id } = useParams<{ movie_id: string }>();
    const url = Endpoints.movie_detail({ movie_id })

    const { data, isLoading, isFetching } = useQuery<any, any, {movie: null | MovieTypes }, string[]>({
        queryFn,
        queryKey: [url],
        initialData: {
            movie: null,
        }
    })

    const [suggestions, setSuggestions] = useState<MovieTypes[]>([]);



    useEffect(() => {

        fetchSuggestedMovies(setSuggestions, movie_id);

    }, [movie_id])


    return {
        ...data,
        isLoading: !!data.movie ? isLoading : isFetching,
        suggestions,
    }
}