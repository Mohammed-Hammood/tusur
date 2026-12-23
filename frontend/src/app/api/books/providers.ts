/**
 * Adapters of the book libraries. Each one asks its own API and renames the answer to `BookTypes`
 * (one shape for every library; a field the source does not give becomes "" or []).
 * Used by api/books/route.ts and by the server prefetch of the books layouts.
 */
import { BookLinkT, BooksFiltersTypes, BooksLanguage, BooksListResponseT, BookTypes, Libraries } from "@/shared/types";

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------
/** The libraries are free and have no key, so be gentle: Next keeps their answers for an hour. */
const UPSTREAM_REVALIDATE_S = 60 * 60;
const UPSTREAM_TIMEOUT_MS = 9000;
/** Used when the search box is empty (a library cannot list "everything"). The site is about technology. */
const GOOGLE_DEFAULT_QUERY = "subject:computers";
const OPENLIBRARY_DEFAULT_QUERY = "subject:programming";

const GOOGLE = "https://www.googleapis.com/books/v1";
const ARCHIVE = "https://archive.org";
const OPENLIBRARY = "https://openlibrary.org";
const DBOOKS = "https://www.dbooks.org/api";

type ListParams = Pick<BooksFiltersTypes, "query" | "page" | "limit" | "language" | "sort">;
type ListResult = { books: BookTypes[]; total: number };

export class UpstreamError extends Error {
    constructor(public status: number, message: string) {
        super(message);
    }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
async function getJSON<T = any>(url: string): Promise<T> {
    let res: Response;
    try {
        res = await fetch(url, {
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
            next: { revalidate: UPSTREAM_REVALIDATE_S },
        });
    } catch {
        throw new UpstreamError(504, `No answer from ${new URL(url).host}`);
    }
    if (!res.ok) throw new UpstreamError(res.status, `${new URL(url).host} answered ${res.status}`);
    try {
        return (await res.json()) as T;
    } catch {
        throw new UpstreamError(502, `${new URL(url).host} sent something that is not JSON`);
    }
}

/** "a" | 12 | ["a", "b"] → "a" | "12" | "a, b"; anything else → "". */
const str = (value: unknown): string => {
    if (typeof value === "string") return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
    if (Array.isArray(value)) return value.map(str).filter(Boolean).join(", ");
    return "";
};

const first = (value: unknown): string => (Array.isArray(value) ? str(value[0]) : str(value));

const list = (value: unknown, max = 10): string[] =>
    Array.isArray(value) ? value.map(str).filter(Boolean).slice(0, max) : [];

const stripHtml = (value: unknown): string =>
    str(value)
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/p>/gi, "\n")
        .replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&#x27;/g, "'")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

const https = (url: unknown): string => str(url).replace(/^http:\/\//i, "https://");

const year = (value: unknown): string => /\d{4}/.exec(str(value))?.[0] ?? "";

const LANGUAGE_CODES: Record<string, string> = {
    eng: "en", english: "en", en: "en",
    rus: "ru", russian: "ru", ru: "ru",
    ara: "ar", arabic: "ar", ar: "ar",
    per: "fa", fas: "fa", persian: "fa", farsi: "fa", fa: "fa",
    ger: "de", deu: "de", german: "de", de: "de",
    fre: "fr", fra: "fr", french: "fr", fr: "fr",
    spa: "es", spanish: "es", es: "es",
    ita: "it", italian: "it", it: "it",
    tur: "tr", turkish: "tr", tr: "tr",
    chi: "zh", zho: "zh", chinese: "zh", zh: "zh",
    jpn: "ja", japanese: "ja", ja: "ja",
    lat: "la", latin: "la", la: "la",
};

/** Short code when we know the language ("eng" → "en"), the lower-cased text otherwise. */
const language = (value: unknown): string => {
    const raw = first(value).toLowerCase();
    return LANGUAGE_CODES[raw] ?? raw;
};

/** Language of the filter → what each library calls it. */
const LANGUAGE_ALIASES: Record<Exclude<BooksLanguage, "all">, { iso3: string; archive: string[] }> = {
    en: { iso3: "eng", archive: ["eng", "English"] },
    ru: { iso3: "rus", archive: ["rus", "Russian"] },
    ar: { iso3: "ara", archive: ["ara", "Arabic"] },
    fa: { iso3: "per", archive: ["per", "fas", "Persian"] },
};

const link = (kind: string, url: unknown, label = ""): BookLinkT | null => {
    const href = https(url);
    return href ? { kind, url: href, label } : null;
};

const links = (...items: (BookLinkT | null)[]): BookLinkT[] => {
    const seen = new Set<string>();
    return items.filter((item): item is BookLinkT => {
        if (!item || seen.has(item.url)) return false;
        seen.add(item.url);
        return true;
    });
};

const emptyBook = (library: Libraries, id: string): BookTypes => ({
    id,
    library,
    title: "",
    subtitle: "",
    authors: "",
    publisher: "",
    year: "",
    language: "",
    pages: "",
    rating: "",
    price: "",
    isbn: "",
    image: "",
    description: "",
    url: "",
    categories: [],
    links: [],
});

const slice = <T>(items: T[], { page, limit }: { page: number; limit: number }): T[] =>
    items.slice((page - 1) * limit, page * limit);

// ---------------------------------------------------------------------------
// Google Books  (https://developers.google.com/books/docs/v1/using)
// ---------------------------------------------------------------------------
const googleBook = (item: any): BookTypes => {
    const info = item?.volumeInfo ?? {};
    const sale = item?.saleInfo ?? {};
    const access = item?.accessInfo ?? {};
    const images = info.imageLinks ?? {};
    const identifiers: { type: string; identifier: string }[] = info.industryIdentifiers ?? [];
    const isbn = identifiers.find(i => i.type === "ISBN_13") ?? identifiers.find(i => i.type === "ISBN_10");
    const money = sale.retailPrice ?? sale.listPrice;
    const price = sale.saleability === "FREE"
        ? "Free"
        : money?.amount ? `${money.amount} ${str(money.currencyCode)}`.trim() : "";
    const readable = access.viewability && access.viewability !== "NO_PAGES";

    return {
        ...emptyBook(Libraries.google, str(item?.id)),
        title: str(info.title),
        subtitle: str(info.subtitle),
        authors: str(info.authors),
        publisher: str(info.publisher),
        year: year(info.publishedDate),
        language: language(info.language),
        pages: str(info.pageCount || ""),
        rating: str(info.averageRating),
        price,
        isbn: str(isbn?.identifier),
        image: https(images.extraLarge || images.large || images.medium || images.small || images.thumbnail || images.smallThumbnail).replace("&edge=curl", ""),
        description: stripHtml(info.description),
        url: https(info.infoLink || info.canonicalVolumeLink),
        categories: list(info.categories, 6),
        links: links(
            readable ? link("read", access.webReaderLink) : null,
            access.pdf?.isAvailable ? link("pdf", access.pdf.downloadLink) : null,
            access.epub?.isAvailable ? link("epub", access.epub.downloadLink) : null,
            link("preview", info.previewLink),
        ),
    };
};

const google = {
    async list({ query, page, limit, language: lang, sort }: ListParams): Promise<ListResult> {
        const params = new URLSearchParams({
            q: query || GOOGLE_DEFAULT_QUERY,
            startIndex: String((page - 1) * limit),
            maxResults: String(limit),
            printType: "books",
            orderBy: sort === "newest" ? "newest" : "relevance",
        });
        if (lang !== "all") params.set("langRestrict", lang);
        // Optional: without a key Google shares one small daily quota between all anonymous callers.
        if (process.env.GOOGLE_BOOKS_API_KEY) params.set("key", process.env.GOOGLE_BOOKS_API_KEY);

        const res = await getJSON(`${GOOGLE}/volumes?${params}`);
        return { books: (res.items ?? []).map(googleBook), total: Number(res.totalItems) || 0 };
    },
    async detail(id: string): Promise<BookTypes | null> {
        const key = process.env.GOOGLE_BOOKS_API_KEY ? `?key=${process.env.GOOGLE_BOOKS_API_KEY}` : "";
        const res = await getJSON(`${GOOGLE}/volumes/${encodeURIComponent(id)}${key}`);
        return res?.id ? googleBook(res) : null;
    },
};

// ---------------------------------------------------------------------------
// Internet Archive  (https://archive.org/advancedsearch.php, https://archive.org/metadata/<id>)
// ---------------------------------------------------------------------------
const lucene = (text: string): string => text.replace(/[+\-&|!(){}[\]^"~*?:\\/]/g, " ").replace(/\s+/g, " ").trim();

const archiveBook = (doc: any): BookTypes => {
    const id = str(doc?.identifier);
    return {
        ...emptyBook(Libraries.archive, id),
        title: first(doc?.title),
        authors: str(doc?.creator),
        publisher: str(doc?.publisher),
        year: year(doc?.year || doc?.date),
        language: language(doc?.language),
        image: id ? `${ARCHIVE}/services/img/${encodeURIComponent(id)}` : "",
        description: stripHtml(doc?.description),
        url: id ? `${ARCHIVE}/details/${encodeURIComponent(id)}` : "",
        categories: list(Array.isArray(doc?.subject) ? doc.subject : String(doc?.subject ?? "").split(/;\s*/), 6),
        links: id ? links(link("read", `${ARCHIVE}/details/${encodeURIComponent(id)}`)) : [],
    };
};

const archive = {
    async list({ query, page, limit, language: lang, sort }: ListParams): Promise<ListResult> {
        const text = lucene(query);
        const clauses = ["mediatype:texts"];
        if (text) clauses.unshift(`(title:(${text}) OR creator:(${text}) OR subject:(${text}))`);
        if (lang !== "all") clauses.push(`(${LANGUAGE_ALIASES[lang].archive.map(l => `language:${l}`).join(" OR ")})`);

        const params = new URLSearchParams({ q: clauses.join(" AND "), rows: String(limit), page: String(page), output: "json" });
        for (const field of ["identifier", "title", "creator", "year", "date", "language", "publisher", "description", "subject"]) {
            params.append("fl[]", field);
        }
        if (sort === "newest") params.append("sort[]", "publicdate desc");
        else if (!text) params.append("sort[]", "downloads desc");

        const res = await getJSON(`${ARCHIVE}/advancedsearch.php?${params}`);
        const docs: any[] = res?.response?.docs ?? [];
        return { books: docs.map(archiveBook).filter(book => book.id), total: Number(res?.response?.numFound) || 0 };
    },
    async detail(id: string): Promise<BookTypes | null> {
        const res = await getJSON(`${ARCHIVE}/metadata/${encodeURIComponent(id)}`);
        const meta = res?.metadata;
        if (!meta) return null;

        const files: { name?: string; format?: string }[] = res.files ?? [];
        const file = (test: (name: string) => boolean) => files.find(f => f.name && test(f.name.toLowerCase()))?.name;
        const download = (name?: string) => name ? `${ARCHIVE}/download/${encodeURIComponent(id)}/${name.split("/").map(encodeURIComponent).join("/")}` : "";

        const book = archiveBook({ ...meta, identifier: id, subject: meta.subject });
        return {
            ...book,
            links: links(
                ...book.links,
                link("pdf", download(file(n => n.endsWith(".pdf")))),
                link("epub", download(file(n => n.endsWith(".epub")))),
            ),
        };
    },
};

// ---------------------------------------------------------------------------
// Open Library  (https://openlibrary.org/dev/docs/api/search)
// ---------------------------------------------------------------------------
const OL_FIELDS = "key,title,subtitle,author_name,first_publish_year,cover_i,language,publisher,number_of_pages_median,ratings_average,isbn,subject,ia";

const olCover = (id: unknown, size: "M" | "L" = "M"): string => id ? `https://covers.openlibrary.org/b/id/${id}-${size}.jpg` : "";

const openLibraryBook = (doc: any): BookTypes => {
    const key = str(doc?.key);
    const id = key.split("/").pop() ?? "";
    const iaId = first(doc?.ia);
    const rating = Number(doc?.ratings_average);
    return {
        ...emptyBook(Libraries.openlibrary, id),
        title: str(doc?.title),
        subtitle: str(doc?.subtitle),
        authors: str(doc?.author_name),
        publisher: first(doc?.publisher),
        year: year(doc?.first_publish_year),
        language: language(doc?.language),
        pages: str(doc?.number_of_pages_median),
        rating: rating > 0 ? rating.toFixed(1) : "",
        isbn: first(doc?.isbn),
        image: olCover(doc?.cover_i),
        url: key ? `${OPENLIBRARY}${key}` : "",
        categories: list(doc?.subject, 6),
        links: links(iaId ? link("read", `${ARCHIVE}/details/${encodeURIComponent(iaId)}`) : null),
    };
};

const openlibrary = {
    async list({ query, page, limit, language: lang, sort }: ListParams): Promise<ListResult> {
        let q = query || OPENLIBRARY_DEFAULT_QUERY;
        if (lang !== "all") q += ` language:${LANGUAGE_ALIASES[lang].iso3}`;
        const params = new URLSearchParams({ q, page: String(page), limit: String(limit), fields: OL_FIELDS });
        if (sort === "newest") params.set("sort", "new");

        const res = await getJSON(`${OPENLIBRARY}/search.json?${params}`);
        return { books: (res.docs ?? []).map(openLibraryBook).filter((b: BookTypes) => b.id), total: Number(res.numFound) || 0 };
    },
    async detail(id: string): Promise<BookTypes | null> {
        if (!/^OL\d+W$/i.test(id)) return null;
        const [work, found] = await Promise.all([
            getJSON(`${OPENLIBRARY}/works/${id}.json`),
            // Authors, publisher, pages... live in the search index, not in the work record.
            getJSON(`${OPENLIBRARY}/search.json?${new URLSearchParams({ q: `key:/works/${id}`, limit: "1", fields: OL_FIELDS })}`)
                .then(r => r?.docs?.[0] ?? null)
                .catch(() => null),
        ]);
        if (!work?.key && !work?.title) return null;

        const book = openLibraryBook({ ...(found ?? {}), key: `/works/${id}`, title: found?.title || work.title });

        let authors = book.authors;
        if (!authors && Array.isArray(work.authors)) {
            const names = await Promise.all(
                work.authors.slice(0, 5).map((a: any) =>
                    a?.author?.key ? getJSON(`${OPENLIBRARY}${a.author.key}.json`).then(r => str(r?.name)).catch(() => "") : "",
                ),
            );
            authors = names.filter(Boolean).join(", ");
        }

        return {
            ...book,
            authors,
            image: olCover(work.covers?.find((c: number) => c > 0), "L") || book.image,
            description: stripHtml(typeof work.description === "object" ? work.description?.value : work.description),
            year: book.year || year(work.first_publish_date),
            categories: book.categories.length ? book.categories : list(work.subjects, 6),
        };
    },
};

// ---------------------------------------------------------------------------
// DBooks  (https://www.dbooks.org/api)
// ---------------------------------------------------------------------------
const dBook = (item: any): BookTypes => ({
    ...emptyBook(Libraries.dbooks, str(item?.id)),
    title: str(item?.title),
    subtitle: str(item?.subtitle),
    authors: str(item?.authors),
    publisher: str(item?.publisher),
    year: year(item?.year),
    pages: str(item?.pages),
    image: https(item?.image),
    description: stripHtml(item?.description),
    url: https(item?.url),
    links: links(link("download", item?.download)),
});

const dbooks = {
    async list({ query, page, limit }: ListParams): Promise<ListResult> {
        // The API answers with every match at once: pages are cut here.
        const res = await getJSON(`${DBOOKS}/${query ? `search/${encodeURIComponent(query)}` : "recent"}`);
        const books: BookTypes[] = (res.books ?? []).map(dBook);
        return { books: slice(books, { page, limit }), total: books.length };
    },
    async detail(id: string): Promise<BookTypes | null> {
        const res = await getJSON(`${DBOOKS}/book/${encodeURIComponent(id)}`);
        return res?.id ? dBook(res) : null;
    },
};

// ---------------------------------------------------------------------------
// Public API of this module
// ---------------------------------------------------------------------------
const PROVIDERS: Record<Libraries, { list: (p: ListParams) => Promise<ListResult>; detail: (id: string) => Promise<BookTypes | null> }> = {
    [Libraries.google]: google,
    [Libraries.archive]: archive,
    [Libraries.openlibrary]: openlibrary,
    [Libraries.dbooks]: dbooks,
};

/** One page of books of the chosen library, in the common shape. */
export async function getBooksList(filters: BooksFiltersTypes): Promise<BooksListResponseT> {
    const { library, query, page, limit, language: lang, sort } = filters;
    const { books, total } = await PROVIDERS[library].list({ query: query.trim(), page, limit, language: lang, sort });
    return {
        ok: true,
        status: 200,
        error: null,
        cached: false,
        library,
        query,
        page,
        limit,
        books: books.filter(book => book.id && book.title),
        books_count: Math.max(total, books.length),
    };
}

/** One book of the chosen library, in the common shape (null when the library does not know it). */
export async function getBook(library: Libraries, id: string): Promise<BookTypes | null> {
    try {
        return await PROVIDERS[library].detail(id);
    } catch (error) {
        if (error instanceof UpstreamError && (error.status === 404 || error.status === 400)) return null;
        throw error;
    }
}
