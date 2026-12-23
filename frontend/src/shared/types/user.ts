import { ImageTypes } from "./images"

export type AuthenticatedUserT = {
    id:number;
    email: string;
    is_superuser: boolean;
    is_staff: boolean;
    is_active: boolean;
}


export interface ProfileTypes {
    id: number;
    gender: string;
    user: AuthenticatedUserT;
    domain: string;
    domain_last_updated: string;
    first_name: string;
    patronymic?: string;
    last_name: string;
    birthday: string;
    edit_mode: boolean;
    background_image: ImageTypes;
    /** Which part of the cover stays visible: 0 top, 1 center, 2 bottom. */
    cover_position_y: number;
    friends: number[];
    posts_visibility: boolean;
    image: ImageTypes;
    description?: string;
    last_modified: string;
    time_created: string;
    is_quote_visible: boolean;
    quote_id:number;
}

export interface ProfilePublicTypes {
    id: number;
    user: number;
    first_name: string;
    patronymic?: string;
    last_name: string;
    domain: string;
    background_image: ImageTypes;
    image: ImageTypes;
    description?: string;
    is_quote_visible: boolean;
    quote_id:number;
    /** Which part of the cover stays visible: 0 top, 1 center, 2 bottom. */
    cover_position_y: number;
    /** New API: the friendship of the logged in user with this user. */
    friendship?: FriendshipStateT;
    friends_count?: number;
}
/** "none": not friends, "request_sent" / "request_received": a pending request, "self": the user's own profile. */
export type FriendshipStateT = "self" | "none" | "friends" | "request_sent" | "request_received";
export interface UsersFiltersTypes {
    page: number;
    limit: number;
    query: string;
    order: "id" | "-id";
    /** "friends": only the friends of the logged in user. */
    show: "all" | "friends";
}

export interface FriendsFiltersTypes {
    page: number;
    limit: number;
    query: string;
    order: "id" | "-id";
}
