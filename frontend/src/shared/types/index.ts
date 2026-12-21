export * from "./user"
export * from './articles';
export * from './trackers';
export * from './images';
export * from "./authentication";
export * from "./apps";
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



