import { ObjectsTypes } from ".";
import { Libraries } from "./books";

export interface FavoriteObjectTypes {
    objectId:string | number;
    image:string;
    id:number;
    user:number;
    title:string;
    slug:string;
    type:ObjectsTypes;
    library?:Libraries;
    timestamp:string;
    /** The user's own note on it (empty when none). */
    note?:string;
}
