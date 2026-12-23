import { ImageTypes } from "./images"

export interface ActorTypes {
    name: string
    character_name: string
    image: string
}
interface GenreTypes {
    id:number;
    title:string;
}
export interface MovieTypes {
    id: number
    title: string
    summary: string
    url: string
    imdb_code: string
    title_english: string
    title_long: string
    slug: string
    year: number
    rating: number
    runtime: number
    genres:GenreTypes[];     
    description_full?: string
    description: string
    synopsis: string
    yt_trailer_code: string
    language: string
    mpa_rating: string
    background_image: string
    background_image_original: string
    small_cover_image: string
    medium_cover_image: string
    large_cover_image?: string
    state: string
    torrents: []
    date_uploaded: string
    date_uploaded_unix: number
    download_count:number
    like_count:number
    image?:ImageTypes;
    screenshots: ImageTypes[];
    cast: ActorTypes[]
    large_screenshot_image1?:string 
    large_screenshot_image2?:string 
    large_screenshot_image3?:string 
}

export interface MoviesFiltersTypes {
    page: number;
    limit: number;
    genre: string;
    quality: string;
    sort_by: string;
    order_by: string;
    rating: number;
    query_term: string;
}
