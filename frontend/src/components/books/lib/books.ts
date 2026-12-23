import { BooksFiltersTypes, BooksLanguage, Libraries } from "@/shared/types";
import { AppRoutes } from "@/shared/routes";

/** Libraries in the order the "Library" filter shows them. */
export const LIBRARIES: Libraries[] = [
    Libraries.google,
    Libraries.archive,
    Libraries.openlibrary,
    Libraries.dbooks,
];

/** What each library can do. A filter a library cannot use is disabled in the UI and ignored by the API. */
export const LIBRARY_FEATURES: Record<Libraries, { language: boolean; sort: boolean }> = {
    [Libraries.google]: { language: true, sort: true },
    [Libraries.archive]: { language: true, sort: true },
    [Libraries.openlibrary]: { language: true, sort: true },
    [Libraries.dbooks]: { language: false, sort: false },
};

export const BOOKS_LANGUAGES: BooksLanguage[] = ["all", "en", "ru", "ar", "fa"];
export const BOOKS_LIMITS = [10, 20, 30, 40];

export const isLibrary = (value: unknown): value is Libraries =>
    typeof value === "string" && (LIBRARIES as string[]).includes(value);

/**
 * Same filters, but with the ones the library cannot use put back to their default.
 * The API caches by the result, so two URLs that mean the same thing share one cache entry.
 */
export const effectiveBooksFilters = (filters: BooksFiltersTypes): BooksFiltersTypes => {
    const features = LIBRARY_FEATURES[filters.library];
    return {
        ...filters,
        language: features.language ? filters.language : "all",
        sort: features.sort ? filters.sort : "relevance",
    };
};

/** A book's address: its id may hold "/" or ":" (Internet Archive, Open Library), so it is encoded. */
export const bookPath = (library: string, id: string): string =>
    AppRoutes.book({ library_id: library, book_id: encodeURIComponent(id) });
