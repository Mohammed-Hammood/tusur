/**
 * Translation key of an article category, in articles.json: "computer_science" and "computer science" -> "article_category_computer_science"
 * (and "all" -> "article_category_all"). Articles have their own category names; they do not use the shared `category_*` keys.
 */
export const articleCategoryKey = (category: string): string =>
    `article_category_${category.trim().toLowerCase().replace(/\s+/g, "_")}`
