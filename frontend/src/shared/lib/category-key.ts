/**
 * Translation key of a category (shared `Categories`), in common.json:
 * "motivational quotes" (a value) and "motivational_quotes" (a key) -> "category_motivational_quotes".
 * Every mini-app that shows a category (articles, images, trackers) uses these keys.
 */
export const categoryKey = (category: string): string =>
    `category_${category.trim().toLowerCase().replace(/\s+/g, "_")}`;
