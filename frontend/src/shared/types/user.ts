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
    settings: {
        background_image_position_y: number;
    };
    image: ImageTypes;
    description?: string;
    last_modified: string;
    time_created: string;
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
    settings: {
        background_image_position_y: number;
    };
}

export interface UsersFiltersTypes {
    page: number;
    limit: number;
    query: string;
    order: "id" | "-id";
}
