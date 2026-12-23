import { kv } from "@vercel/kv";
import { NextRequest, NextResponse } from "next/server";
import { BookResponseT, BooksFiltersTypes, BooksListResponseT } from "@/shared/types";
import { BOOKS_LANGUAGES, BOOKS_LIMITS, effectiveBooksFilters, isLibrary } from "@/components/books/lib";
import { DefaultBooksFilters } from "@/components/books/constants";
import { getBook, getBooksList, UpstreamError } from "./providers";

/**
 * Books API.
 *   GET /api/books?library=google&query=react&page=1&limit=10&language=all&sort=relevance   → a page of books
 *   GET /api/books?library=google&id=<book id>                                                → one book
 *
 * The frontend always talks to this route. The route asks the chosen library, renames the fields to one
 * shape (BookTypes) and keeps the answer, so the same request is not sent to the library again and again.
 */

// ---------------------------------------------------------------------------
// Cache
// ---------------------------------------------------------------------------
// Layer 1: memory of this server instance (fast, lost on restart / on another serverless instance).
// Layer 2: Vercel KV, used only when its env variables exist (shared by all instances).
// Also: requests for the same thing that arrive together share one request to the library, and when the
// library is down an old answer is better than an error.
const TTL_LIST_S = 60 * 60;          // lists change slowly
const TTL_BOOK_S = 60 * 60 * 24;     // a book page changes even more slowly
const STALE_S = 60 * 60 * 24 * 7;    // how long an expired answer may still replace an error
const MAX_ENTRIES = 400;
const KV_PREFIX = "wot:books:v1:";

type Entry = { value: unknown; freshUntil: number; staleUntil: number };

const globalForCache = globalThis as unknown as {
    __booksMemory?: Map<string, Entry>;
    __booksInflight?: Map<string, Promise<unknown>>;
};
// On globalThis so that hot reload in development does not empty it.
const memory = (globalForCache.__booksMemory ??= new Map<string, Entry>());
const inflight = (globalForCache.__booksInflight ??= new Map<string, Promise<unknown>>());
const kvEnabled = !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

function remember(key: string, value: unknown, ttlS: number) {
    const now = Date.now();
    memory.delete(key); // re-insert so the Map keeps the newest last
    memory.set(key, { value, freshUntil: now + ttlS * 1000, staleUntil: now + (ttlS + STALE_S) * 1000 });
    while (memory.size > MAX_ENTRIES) memory.delete(memory.keys().next().value as string);
}

/**
 * Answers from the cache when it can, otherwise runs `load` (once, even if many requests ask together)
 * and keeps what it returns. `shouldStore` lets the caller skip answers that are not worth keeping.
 */
async function cached<T>(
    key: string,
    ttlS: number,
    load: () => Promise<T>,
    shouldStore: (value: T) => boolean = () => true,
): Promise<{ value: T; cached: boolean }> {
    const hit = memory.get(key);
    if (hit && hit.freshUntil > Date.now()) return { value: hit.value as T, cached: true };

    if (kvEnabled) {
        try {
            const fromKv = await kv.get<T>(KV_PREFIX + key);
            if (fromKv) {
                remember(key, fromKv, ttlS);
                return { value: fromKv, cached: true };
            }
        } catch { /* KV is only a booster: go on without it */ }
    }

    let pending = inflight.get(key) as Promise<T> | undefined;
    if (!pending) {
        pending = load().finally(() => inflight.delete(key));
        inflight.set(key, pending);
    }

    try {
        const value = await pending;
        if (shouldStore(value)) {
            remember(key, value, ttlS);
            if (kvEnabled) kv.set(KV_PREFIX + key, value, { ex: ttlS + STALE_S }).catch(() => { });
        }
        return { value, cached: false };
    } catch (error) {
        if (hit && hit.staleUntil > Date.now()) return { value: hit.value as T, cached: true };
        throw error;
    }
}

// ---------------------------------------------------------------------------
// Request → filters
// ---------------------------------------------------------------------------
const int = (value: string | null, fallback: number, min: number, max: number): number => {
    const n = parseInt(value ?? "", 10);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

function readFilters(params: URLSearchParams): BooksFiltersTypes | null {
    const library = params.get("library") ?? DefaultBooksFilters.library;
    if (!isLibrary(library)) return null;

    const language = params.get("language") ?? "all";
    const limit = int(params.get("limit"), DefaultBooksFilters.limit, 1, Math.max(...BOOKS_LIMITS));

    return effectiveBooksFilters({
        library,
        query: (params.get("query") ?? "").replace(/\s+/g, " ").trim().slice(0, 100),
        page: int(params.get("page"), 1, 1, 1000),
        limit,
        language: (BOOKS_LANGUAGES as string[]).includes(language) ? (language as BooksFiltersTypes["language"]) : "all",
        sort: params.get("sort") === "newest" ? "newest" : "relevance",
    });
}

// ---------------------------------------------------------------------------
// Answers
// ---------------------------------------------------------------------------
type Fail = { ok: false; status: number; error: string; cached: false };

const fail = (status: number, error: string) =>
    NextResponse.json<Fail>({ ok: false, status, error, cached: false }, {
        status,
        headers: { "Cache-Control": "no-store" },
    });

const succeed = <T extends object>(body: T, ttlS: number) =>
    NextResponse.json(body, {
        headers: {
            // Also lets the CDN / the browser keep it. "stale-while-revalidate" shows the old copy while a new one is fetched.
            "Cache-Control": `public, max-age=60, s-maxage=${ttlS}, stale-while-revalidate=${ttlS * 2}`,
        },
    });

const upstreamFailure = (error: unknown) => {
    const detail = error instanceof UpstreamError ? error.message : "unexpected error";
    console.error("[api/books]", detail);
    return fail(502, "The library does not answer. Try again later.");
};

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const filters = readFilters(searchParams);
    if (!filters) return fail(400, "Unknown library.");

    const id = searchParams.get("id");

    // --- one book ---
    if (id !== null) {
        if (!/^[\w.:-]{1,120}$/.test(id)) return fail(400, "Wrong book id.");
        try {
            const { value, cached: fromCache } = await cached(
                `book:${filters.library}:${id}`,
                TTL_BOOK_S,
                () => getBook(filters.library, id),
                book => book !== null, // a missing book is not worth remembering
            );
            if (!value) return fail(404, "Book not found.");
            return succeed<BookResponseT>({ ok: true, status: 200, error: null, cached: fromCache, book: value }, TTL_BOOK_S);
        } catch (error) {
            return upstreamFailure(error);
        }
    }

    // --- a page of books ---
    // The key has every filter that changes the answer (and only those: see effectiveBooksFilters).
    const { library, query, page, limit, language, sort } = filters;
    const key = `list:${library}:${language}:${sort}:${limit}:${page}:${query.toLowerCase()}`;

    try {
        const { value, cached: fromCache } = await cached<BooksListResponseT>(
            key,
            TTL_LIST_S,
            () => getBooksList(filters),
            list => list.books.length > 0, // an empty page may be a hiccup of the library: ask again next time
        );
        return succeed<BooksListResponseT>({ ...value, cached: fromCache }, TTL_LIST_S);
    } catch (error) {
        return upstreamFailure(error);
    }
}
