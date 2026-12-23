import type {
    CAR_BODIES,
    CAR_COMPANIES,
    CAR_CURRENCIES,
    CAR_DRIVETRAINS,
    CAR_ENGINE_LAYOUTS,
  CAR_PAGE_SIZES,
    CAR_EXPORT_FORMATS,
    CAR_FUELS,
    CAR_SEAT_GROUPS,
    CAR_SEGMENTS,
    CAR_SORTS,
    CAR_TAGS,
    CAR_TRANSMISSIONS,
    CATALOG_VIEWS,
    COMPANY_SORTS,
    FLAG_FILTER_KEYS,
    LIST_FILTER_KEYS,
    RANGE_FILTER_KEYS,
} from "../constants"

// Ids are derived from the lists in ../constants (type-only import, so there is no runtime cycle):
// adding a value there updates these types, and there is no second list to keep in sync.
export type CarCompanyId = (typeof CAR_COMPANIES)[number]["id"]

export type CarCountryId = (typeof CAR_COMPANIES)[number]["country"]

export type CarBodyId = (typeof CAR_BODIES)[number]

export type CarEngineLayout = (typeof CAR_ENGINE_LAYOUTS)[number]

export type CarSortId = (typeof CAR_SORTS)[number]

export type CarExportFormat = (typeof CAR_EXPORT_FORMATS)[number]

export type CarFuel = (typeof CAR_FUELS)[number]

export type CarDrivetrain = (typeof CAR_DRIVETRAINS)[number]

export type CarTransmission = (typeof CAR_TRANSMISSIONS)[number]

export type CarSegment = (typeof CAR_SEGMENTS)[number]

export type CarTag = (typeof CAR_TAGS)[number]

export type CarPageSize = (typeof CAR_PAGE_SIZES)[number]

export type CatalogView = (typeof CATALOG_VIEWS)[number]

export type CompanySortId = (typeof COMPANY_SORTS)[number]

export type CarCurrency = (typeof CAR_CURRENCIES)[number]

export type CarSeatGroup = (typeof CAR_SEAT_GROUPS)[number]

export type CarCompany = {
    id: CarCompanyId
    name: string
    founded: number
    country: CarCountryId
    /** City of the headquarters, in English (the texts of every language are `hq_<id>`). */
    headquarters: string
    website: string
}

export type Car = {
    /** snake_case id, also used in the page address. */
    id: string
    /** Proper name, the same in every language. */
    name: string
    company: CarCompanyId
    /** Model or chassis code. */
    model: string
    /** Year production started. */
    year: number
    body: CarBodyId
    /** `cc` is 0 for an electric motor. */
    engine: { cc: number; layout: CarEngineLayout }
    /** Output in horsepower (PS), rounded. */
    hp: number
    /** What the car runs on (launch version). */
    fuel: CarFuel
    /** Which wheels are driven (launch version): front, rear, all-wheel (permanent) or four-wheel (selectable, with low range). */
    drivetrain: CarDrivetrain
    /** Most common gearbox of the launch version. Electric cars with a single-speed drive are `automatic`. */
    transmission: CarTransmission
    /** Seats, driver included. */
    seats: number
    segment: CarSegment
    /** Approximate price of the launch version when it went on sale, in whole US dollars of that year (not adjusted for inflation). Home-market price converted at the exchange rate of the time; the US price when the car was sold there. */
    priceUsd?: number
    /** The launch price in the home-market currency of the time, rounded (e.g. Reichsmark, Deutsche Mark, yen, pound, euro). Left out when the car was priced in dollars or the figure is not known. */
    priceLocal?: { amount: number; currency: CarCurrency }
    /** Last year of production, or leave out while the car is still built or when it is not known. */
    endYear?: number
    /** Highlights, such as an icon or a racing car. */
    tags?: CarTag[]
    /** Peak torque in newton metres. */
    torqueNm?: number
    /** Top speed in km/h. */
    topSpeedKmh?: number
    /** Seconds from 0 to 100 km/h. */
    zeroTo100?: number
    /** Kerb weight in kilograms. */
    weightKg?: number
    /** Who took the photo, shown under it. Needed for most photos from Wikimedia Commons. */
    imageCredit?: string
    /** Licence of the photo, for example "CC BY-SA 4.0". */
    imageLicense?: string
    /** An https address where the figures of this car can be checked. */
    source?: string
    /** Optional photo: a path under public/ (e.g. /cars/bmw_m1.jpg) or an https address from a host allowed in next.config.ts. Without it the card shows a drawing of the body type. */
    image?: string
}

/** A range with an open end on either side. `null` means no limit. */
export type NumberRange = { min: number | null; max: number | null }

export type ListFilterKey = (typeof LIST_FILTER_KEYS)[number]

export type RangeFilterKey = (typeof RANGE_FILTER_KEYS)[number]

export type FlagFilterKey = (typeof FLAG_FILTER_KEYS)[number]

export type CarsFilters = {
    search: string
    companies: CarCompanyId[]
    bodies: CarBodyId[]
    layouts: CarEngineLayout[]
    fuels: CarFuel[]
    drivetrains: CarDrivetrain[]
    transmissions: CarTransmission[]
    segments: CarSegment[]
    seats: CarSeatGroup[]
    tags: CarTag[]
    /** First year of production. */
    year: NumberRange
    /** Power in PS. */
    hp: NumberRange
    /** Engine size in cc. Electric cars have 0. */
    cc: NumberRange
    /** Launch price in US dollars. Cars without a price never match an active range. */
    price: NumberRange
    /** Year the company was founded (company view only). */
    founded: NumberRange
    /** Only cars that are at least `CLASSIC_AGE_YEARS` old. */
    classic: boolean
    /** Only cars that are still built (no `endYear`). */
    inProduction: boolean
    sort: CarSortId
    /** Whether the page lists cars or companies. Search is shared by both; the filters below belong to one view each. */
    view: CatalogView
    /** Company view: countries of the companies to show. */
    countries: CarCountryId[]
    /** Company view: sort order. */
    companySort: CompanySortId
    /** How many cars or companies a page lists (both views). */
    pageSize: CarPageSize
}

export type CarsFilterActions = {
    setSearch: (search: string) => void
    /** Adds the value to the list filter, or removes it when it is already there. */
    toggle: <K extends ListFilterKey>(key: K, value: CarsFilters[K][number]) => void
    /** Replaces the values of the list filter, for the selects. */
    setList: <K extends ListFilterKey>(key: K, values: CarsFilters[K]) => void
    setRange: (key: RangeFilterKey, range: NumberRange) => void
    setFlag: (key: FlagFilterKey, value: boolean) => void
    setSort: (sort: CarSortId) => void
    setView: (view: CatalogView) => void
    /** Replaces the countries of the company filter. */
    setCountries: (countries: CarCountryId[]) => void
    setCompanySort: (sort: CompanySortId) => void
    /** Another page of the list (1 is the first). */
    setPage: (page: number) => void
    setPageSize: (size: CarPageSize) => void
    reset: () => void
}
