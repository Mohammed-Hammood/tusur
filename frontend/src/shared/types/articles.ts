import { AppsNames } from "./apps"
import { ImageTypes } from "./images"
import { ProfilePublicTypes } from "./user"

export interface ArticleTagTypes {
    title:string 
    id:number 
}


export interface ArticleTypes {
    id:number 
    title:string 
    category:string 
    summary:string 
    appName:AppsNames;
    language: LocaleT;
    content_html:string
    content:string;
    user: {
        id:number;
        profile: ProfilePublicTypes;
    };
    is_public:boolean
    path:string
    /** The cover; null when the article has none. */
    image: ImageTypes | null;
    images: string[]
    tags: ArticleTagTypes[]
    timestamp: string ;
    update:string;
    type:"article";
}

/** The filters of the articles list, as the new API names them (GET /articles). */
export interface ArticlesFiltersTypes {
    page: number;
    limit: number;
    query: string;
    /** "rating": the best rated first (similar articles). */
    order: "newest" | "oldest" | "updated" | "rating";
    category: string;
    /** "all" or a language code ("en", "ar"...). */
    language: string;
    /** Only the articles of this user (a profile handle): the profile pages. */
    author?: string;
}
