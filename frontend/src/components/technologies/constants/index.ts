import type {
  LanguageExecution,
  LanguageTyping,
  TechnologiesFilters,
  TechnologyPlatform,
  TechnologyPricing,
  TechnologyCategoryId,
  TechnologyCountryId,
  TechnologyEra,
  TechnologyPageSize,
  TechnologyRepositoryPlatform,
  TechnologySortId,
  TechnologyStatus,
} from "../types";

export const TECHNOLOGY_CATEGORIES: readonly TechnologyCategoryId[] = [
  "language",
  "library",
  "framework",
  "runtime",
  "server",
  "message_broker",
  "hosting",
  "database",
  "os",
  "ide",
  "tool",
  "application",
  "design",
  "game_engine",
  "data",
  "devops",
  "security",
  "networking",
  "testing",
  "protocol",
  "hardware",
  "ai",
  "company",
];

/** Proper names, the same in every language. */
export const REPOSITORY_PLATFORM_NAMES: Record<TechnologyRepositoryPlatform, string> = {
  github: "GitHub",
  gitlab: "GitLab",
  codeberg: "Codeberg",
  npm: "npm",
  pypi: "PyPI",
  crates: "crates.io",
  rubygems: "RubyGems",
  packagist: "Packagist",
  nuget: "NuGet",
  hex: "Hex",
};

/** Platforms that can be used as a filter, in display order. */
export const TECHNOLOGY_SOURCES: readonly TechnologyRepositoryPlatform[] = [
  "github",
  "gitlab",
  "codeberg",
  "npm",
  "pypi",
  "crates",
  "rubygems",
  "packagist",
  "nuget",
  "hex",
];

export const TECHNOLOGY_ERAS: readonly TechnologyEra[] = [
  { id: "before_2000", max: 1999 },
  { id: "2000_2009", min: 2000, max: 2009 },
  { id: "2010_2019", min: 2010, max: 2019 },
  { id: "2020_plus", min: 2020 },
];

export const TECHNOLOGY_COUNTRIES: readonly TechnologyCountryId[] = ["us", "ru", "fr", "cn", "gb", "fi", "ca", "nl", "no", "cz", "au", "de", "kr", "jp", "in", "se", "br", "nz", "ch", "dk", "it", "tw", "ae", "at", "ie"];

export const TECHNOLOGY_SORTS: readonly TechnologySortId[] = [
  "category",
  "name_asc",
  "year_asc",
  "year_desc",
];

export const MAX_SEARCH_LENGTH = 100;

/** The choices of "Show per page" in the filters card. */
export const TECHNOLOGY_PAGE_SIZES: readonly TechnologyPageSize[] = [5, 10, 30, 50, 100];

export const DEFAULT_TECHNOLOGIES_FILTERS: TechnologiesFilters = {
  search: "",
  fields: [],
  categories: [],
  eras: [],
  sources: [],
  sort: "category",
  openSource: false,
  countries: [],
  platforms: [],
  pricing: [],
  typing: [],
  execution: [],
  statuses: [],
  licenses: [],
  pageSize: 10,
};

/** The filter names, in the order of the filters card. */
export const FILTER_KEYS = Object.keys(DEFAULT_TECHNOLOGIES_FILTERS) as (keyof TechnologiesFilters)[];

export const TECHNOLOGY_PLATFORMS: readonly TechnologyPlatform[] = ["web", "windows", "macos", "linux", "android", "ios"];
export const TECHNOLOGY_PRICINGS: readonly TechnologyPricing[] = ["free", "freemium", "paid"];
export const LANGUAGE_TYPINGS: readonly LanguageTyping[] = ["static", "dynamic"];
export const TECHNOLOGY_STATUSES: readonly TechnologyStatus[] = ["active", "maintenance", "deprecated", "discontinued"];
export const LANGUAGE_EXECUTIONS: readonly LanguageExecution[] = ["native", "vm", "interpreted"];

/** A card of the details page, like the other cards of the main column. */
export const SECTION_CLASS = "flex flex-col gap-2 rounded-lg border border-border bg-card p-4 text-card-foreground";
