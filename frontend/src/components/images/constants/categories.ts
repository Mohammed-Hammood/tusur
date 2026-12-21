import { Categories } from "@/shared/constants";

/** Categories an image can belong to (the gallery filter adds "all" on top of these). */
export const ImageCategories = [
    Categories.nature,
    Categories.ai,
    Categories.it,
    Categories.science,
    Categories.network,
    Categories.business,
    Categories.programming,
    Categories.religion,
    Categories.university,
    Categories.flag,
    Categories.motivational_quotes,
    Categories.map,
    Categories.logo,
    Categories.place,
    Categories.sport,
    Categories.mathematics,
    Categories.background,
    Categories.quote,
    Categories.other,
] as const
