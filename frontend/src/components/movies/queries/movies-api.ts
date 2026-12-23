import { request, type QueryCtx } from "@/shared/api/request"
import type { ActorTypes, ImageTypes, MovieTypes } from "@/shared/types";

export type MoviesResponse = { movies: MovieTypes[]; movies_count: number; status: number }
export type MovieResponse = { movie: MovieTypes; status: number }

// ---------------------------------------------------------------------------
// Raw shapes of the YTS-compatible API (Endpoints.moviesList / movie_detail / movie_suggestions)
// ---------------------------------------------------------------------------
type YtsCastT = { name: string; character_name?: string; url_small_image?: string; imdb_code?: string }
type YtsMovieT = Omit<MovieTypes, "genres" | "image" | "screenshots" | "cast" | "description"> & {
    genres?: string[]
    cast?: YtsCastT[]
    description_intro?: string
}
type YtsResponseT<D> = { status: string; status_message: string; data: D }
type YtsListT = YtsResponseT<{ movie_count: number; movies?: YtsMovieT[] }>
type YtsDetailsT = YtsResponseT<{ movie: YtsMovieT }>

/** The UI shows pictures through ImageTypes (the image viewer, the cards). */
const toImage = (id: number, title: string, cdn: string): ImageTypes => ({
    id,
    title,
    cdn,
    source: cdn,
    update: "",
    timestamp: "",
    category: "movie_cover",
    allowed_users: "all",
    tags: [],
} as ImageTypes)

/** YTS movie -> the movie type used by the pages (genres as objects, cover / screenshots as images, cast with a photo). */
export const normalizeMovie = (movie: YtsMovieT): MovieTypes => {
    const cover = movie.large_cover_image || movie.medium_cover_image
    const screenshots = [movie.large_screenshot_image1, movie.large_screenshot_image2, movie.large_screenshot_image3]
        .filter((src): src is string => !!src)
        .map((src, index) => toImage(movie.id * 10 + index + 1, movie.title, src))

    return {
        ...movie,
        description: movie.description_full || movie.description_intro || movie.summary || "",
        genres: (movie.genres ?? []).map((title, index) => ({ id: index, title })),
        image: cover ? toImage(movie.id, movie.title, cover) : undefined,
        screenshots,
        cast: (movie.cast ?? []).map((actor): ActorTypes => ({
            name: actor.name,
            character_name: actor.character_name ?? "",
            image: actor.url_small_image ?? "",
        })),
        like_count: movie.like_count ?? 0,
        download_count: movie.download_count ?? 0,
    }
}

/** The list of movies. Also used by the server prefetch in movies/layout.tsx. */
export const fetchMovies = async ({ queryKey }: QueryCtx): Promise<MoviesResponse> => {
    const { data } = await request<YtsListT>(queryKey[0])
    return { movies: (data.movies ?? []).map(normalizeMovie), movies_count: data.movie_count ?? 0, status: 200 }
}

/** One movie (the movie page). Also used by the server prefetch in the movie layout. */
export const fetchMovie = async ({ queryKey }: QueryCtx): Promise<MovieResponse> => {
    const { data } = await request<YtsDetailsT>(queryKey[0])
    return { movie: normalizeMovie(data.movie), status: 200 }
}

/** Movies similar to the given one (the "Similar movies" row of the movie page). */
export const fetchMovieSuggestions = async (url: string): Promise<MovieTypes[]> => {
    const { data } = await request<YtsListT>(url)
    return (data.movies ?? []).map(normalizeMovie)
}
