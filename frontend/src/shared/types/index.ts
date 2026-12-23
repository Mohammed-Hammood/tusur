export * from "./user"
export * from './articles';
export * from './trackers';
export * from "./books";
export * from "./favorites";
export * from "./quotes";
export * from './images';
export * from "./tools";
export * from "./posts";
export * from "./movies";
export * from "./authentication";
export * from "./apps";
export * from './games';
export * from "./visitor";
import { ImageTypes } from "./images";

export type TagTypes = {
    id: number;
    title: string;
}

declare global {
    interface Window {
        fullScreen?: any;
    }
}

export type MethodTypes = "POST" | "GET" | "DELETE" | "PUT";


export type ShareLinkTypes = {
        image?: ImageTypes | string;
        title: string;
        path: string;
    }


export type ObjectsTypes = "Article" | "Movie" | "Book" | "Quote" | "Tracker" | "Image" | "App" | "Hadith" | "All";

export * from "./languages-reader";
