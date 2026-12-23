import { ProfileTypes } from "./user"

export interface AuthenticationTypes {
    token: string | null;
    isAuthenticated: boolean;
    isLoading:boolean;
    profile?:ProfileTypes;
    isAdmin:boolean;
    emailVerified:boolean;
}