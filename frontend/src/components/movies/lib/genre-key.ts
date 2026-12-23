/** "Sci-Fi" / "Film Noir" (genres of the API) -> "genre_sci_fi" / "genre_film_noir" (translation keys of movies.json). */
export const movieGenreKey = (genre: string): string =>
    `genre_${genre.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}`;
