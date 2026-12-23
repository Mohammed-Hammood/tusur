import type { Technology } from "../types";

/** The main category first, then the extra ones. */
export const categoriesOf = (technology: Technology) => [technology.category, ...(technology.alsoIn ?? [])];
