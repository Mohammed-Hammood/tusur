import { ImageTypes } from "./images";

interface TagTypes {
    id: number;
    title: string;
}
interface AuthorTypes {
    id: number;
    first_name: string;
    last_name?: string;
    image?: ImageTypes;
    description?: string;
    birthday?: string;
    timestamp: string;
    update: string;
    /** The name in other languages (new API): shown with a quote in that language. */
    translations?: { language: string; name: string }[];
}
export interface QuoteTypes {
    id: number;
    author: AuthorTypes;
    quote: string;
    tags: TagTypes[];
    image: ImageTypes | null;
    description?: string;
    category: string;
    /** Language code ("en", "ar"...). */
    language: string;
    is_public: boolean;
    timestamp: string;
    update: string;
    /** New API: how many users liked it, and whether the logged in user did. */
    likes_count?: number;
    liked?: boolean;
    /** The quote in other languages (new API), optional. */
    translations?: QuoteTranslationT[];
}

/** A quote in another language than its own: its text and description. */
export interface QuoteTranslationT {
    /** A language code ("en", "ar"...), never the quote's own language. */
    language: string;
    text: string;
    description: string;
}
/** The filters of the quotes list, as the new API names them (GET /quotes). */
export interface QuotesFiltersTypes {
    page: number;
    limit: number;
    query: string;
    /** "all" or a language code ("en", "ar"...). */
    language: string;
    category: string;
    order: "newest" | "oldest" | "popular";
    /** With a `language`: also the quotes translated to it. */
    with_translations: boolean;
    /** Only the quotes of this author. */
    author_id?: number;
    /** The name of that author, for the filter chip (never sent to the API). */
    author_name?: string;
}
export interface QuotesInitialStateTypes {
    quotesList: QuoteTypes[];
    filters: QuotesFiltersTypes;
    quotes_count: number;
    profileQuote: QuoteTypes | null;
}

