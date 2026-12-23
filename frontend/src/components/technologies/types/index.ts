import type { FieldId } from "../lib/fields";

export type TechnologyCategoryId =
  | "language"
  | "library"
  | "framework"
  | "runtime"
  | "server"
  | "message_broker"
  | "hosting"
  | "database"
  | "os"
  | "ide"
  | "tool"
  | "application"
  | "design"
  | "game_engine"
  | "data"
  | "devops"
  | "security"
  | "networking"
  | "testing"
  | "protocol"
  | "hardware"
  | "ai"
  | "company";

/** Where the source code or the package of a technology is published. */
export type TechnologyRepositoryPlatform =
  | "github"
  | "gitlab"
  | "codeberg"
  | "npm"
  | "pypi"
  | "crates"
  | "rubygems"
  | "packagist"
  | "nuget"
  | "hex";

export type TechnologyRepository = { platform: TechnologyRepositoryPlatform; url: string };

export type TechnologyEraId = "before_2000" | "2000_2009" | "2010_2019" | "2020_plus";

export type TechnologyCountryId = "us" | "ru" | "fr" | "cn" | "gb" | "fi" | "ca" | "nl" | "no" | "cz" | "au" | "de" | "kr" | "jp" | "in" | "se" | "br" | "nz" | "ch" | "dk" | "it" | "tw" | "ae" | "at" | "ie";

/** Where an application, editor or engine runs. */
export type TechnologyPlatform = "web" | "windows" | "macos" | "linux" | "android" | "ios";

/** Free (no paid plan), freemium (a free plan and paid plans) or paid. Open-source items are free unless set. */
export type TechnologyPricing = "free" | "freemium" | "paid";

/** Programming languages only: how types are checked. */
export type LanguageTyping = "static" | "dynamic";

/** Programming languages only: native machine code, bytecode on a virtual machine, or an interpreter. */
export type LanguageExecution = "native" | "vm" | "interpreted";

/**
 * Where a technology is in its life: still developed (active), only fixed and kept secure (maintenance),
 * replaced by a successor that its makers recommend (deprecated), or no longer developed or supported (discontinued).
 */
export type TechnologyStatus = "active" | "maintenance" | "deprecated" | "discontinued";

/** Families of open-source and source-available licenses, for the license filter. */
export type LicenseFamily = "mit" | "apache" | "bsd" | "gpl" | "lgpl" | "agpl" | "mpl" | "epl" | "source_available" | "other";

export type TechnologySortId = "category" | "name_asc" | "year_asc" | "year_desc";

export type TechnologyLogo =
  | { type: "icon"; path: string; hex: string }
  | { type: "emoji"; value: string };

export type Technology = {
  /** snake_case id, also used in the translation keys `tech_[id]_what` and `tech_[id]_used_for`. */
  id: string;
  /** Proper name, the same in every language. */
  name: string;
  /** Main category, used for sorting and grouping. */
  category: TechnologyCategoryId;
  /** Further categories it also belongs to. */
  alsoIn?: readonly TechnologyCategoryId[];
  /** Year of the first public release. */
  year: number;
  website: string;
  /** SPDX license id of the open-source project, when it is known. */
  license?: string;
  /** Where it was created. Only filled in where the catalogue can filter by it. */
  country?: TechnologyCountryId;
  logo: TechnologyLogo;
  /** Open-source repositories and packages, when the technology has any. */
  repositories?: readonly TechnologyRepository[];
  /** Id of the catalogue entry (usually a company) that makes or maintains it. */
  maker?: string;
  platforms?: readonly TechnologyPlatform[];
  pricing?: TechnologyPricing;
  typing?: LanguageTyping;
  execution?: LanguageExecution;
  /** Left out while it is active. */
  status?: Exclude<TechnologyStatus, "active">;
  /** Year its development or support ended (discontinued) or it was deprecated. */
  endYear?: number;
};

export type TechnologyEra = { id: TechnologyEraId; min?: number; max?: number };

export type TechnologiesFilters = {
  search: string;
  fields: FieldId[];
  categories: TechnologyCategoryId[];
  eras: TechnologyEraId[];
  sources: TechnologyRepositoryPlatform[];
  sort: TechnologySortId;
  openSource: boolean;
  countries: TechnologyCountryId[];
  platforms: TechnologyPlatform[];
  pricing: TechnologyPricing[];
  typing: LanguageTyping[];
  execution: LanguageExecution[];
  statuses: TechnologyStatus[];
  licenses: LicenseFamily[];
  /** How many technologies one page shows (one of TECHNOLOGY_PAGE_SIZES). */
  pageSize: TechnologyPageSize;
};

export type TechnologyPageSize = 5 | 10 | 30 | 50 | 100;

export type TechnologiesFilterActions = {
  setSearch: (search: string) => void;
  toggleField: (id: FieldId) => void;
  toggleCategory: (id: TechnologyCategoryId) => void;
  toggleEra: (id: TechnologyEraId) => void;
  toggleSource: (id: TechnologyRepositoryPlatform) => void;
  toggleOpenSource: () => void;
  toggleCountry: (id: TechnologyCountryId) => void;
  /** The select filters: one value, or null for all. */
  setField: (id: FieldId | null) => void;
  setCategory: (id: TechnologyCategoryId | null) => void;
  setEra: (id: TechnologyEraId | null) => void;
  setSource: (id: TechnologyRepositoryPlatform | null) => void;
  setCountry: (id: TechnologyCountryId | null) => void;
  setPlatform: (id: TechnologyPlatform | null) => void;
  setPricing: (id: TechnologyPricing | null) => void;
  setTyping: (id: LanguageTyping | null) => void;
  setExecution: (id: LanguageExecution | null) => void;
  setStatus: (id: TechnologyStatus | null) => void;
  setLicense: (id: LicenseFamily | null) => void;
  setSort: (sort: TechnologySortId) => void;
  /** Another page size goes back to the first page. */
  setPageSize: (pageSize: TechnologyPageSize) => void;
  setPage: (page: number) => void;
  reset: () => void;
};

/** How much of a learning-map step to learn: every item, one of them (they do the same job), or none (extras). */
export type LearningStageKind = "all" | "one" | "optional";

/** One step of a learning map: its id (for its translated title and text), how much to learn, and the technology ids. */
export type LearningStage = {
  id: string;
  kind: LearningStageKind;
  items: readonly string[];
  /** Alternatives and add-ons shown with the step ("also good to know"); they do not count for its progress. */
  alternatives?: readonly string[];
  /**
   * Earlier "pick one" steps whose choice narrows this step: an item listed in WORKS_WITH for some of that step's
   * items is shown only when the choice is one of them (lib/learning-paths.ts).
   */
  dependsOn?: readonly string[];
};
