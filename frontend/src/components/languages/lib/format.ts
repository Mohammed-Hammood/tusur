/** "Beginner 1" (level of the LingQ API) -> "level_beginner_1" (key of languages.json). */
export const levelKey = (level: string): string => `level_${level.trim().toLowerCase().replace(/\s+/g, "_")}`
