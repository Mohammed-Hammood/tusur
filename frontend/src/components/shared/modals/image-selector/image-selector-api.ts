import { request } from "@/shared/api/request";
import { toImage, type BackendImageT, type BackendPageT } from "@/shared/api/backend";
import { Endpoints } from "@/shared/constants";

/** How many images one search shows. */
export const SELECTOR_LIMIT = 40;

/** The images matching `query` (title, description, tags); an empty search lists the newest ones. */
export const fetchSelectorImages = async (query: string, token: string | null, signal?: AbortSignal) => {
    const page = await request<BackendPageT<BackendImageT>>(Endpoints.images({ query, limit: SELECTOR_LIMIT }), { token, signal });
    return page.items.map((image) => toImage(image, ""));
};
