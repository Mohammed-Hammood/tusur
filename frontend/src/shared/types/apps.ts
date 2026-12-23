export type AppsNames  = "movies" | "books" | "favorites" | "games" | "tools" | "articles" | "search";

/**
 * Categories of an app. The ones in `AppCategoryFilters` are filters and groups; "video", "audio", "book" and
 * "image" only describe an app (badges); "other" is the fallback group of an app with no filter category.
 */
type AppCategoryT =
    | "all" | "self_improvement" | "productivity" | "utilities" | "programming" | "mathematics" | "games" | "religion" | "entertainment"
    | "video" | "audio" | "book" | "image" | "other"


export type TApp =  {
    id: number
    title: string
    category: AppCategoryT[]
    icon: string
    is_public: boolean
    tags: string[]
    image: string
    description: string
    path: string
}

export interface AppsFiltersT {
    order: "id" | "-id";
    category: AppCategoryT
    page: number;
    query: string;
    limit: 5 | 10 | 20;
}
