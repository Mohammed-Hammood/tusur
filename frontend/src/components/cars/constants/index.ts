import type { CarCompanyId, CarsFilters } from "../types"

export const MAX_SEARCH_LENGTH = 100

/** The ids below are the single source of truth: the id types in ../types are derived from them. */
export const CAR_COMPANIES = [
    { id: "bmw", name: "BMW", founded: 1916, country: "de", headquarters: "Munich", website: "https://www.bmw.com" },
    { id: "toyota", name: "Toyota", founded: 1937, country: "jp", headquarters: "Toyota City", website: "https://global.toyota" },
    { id: "mercedes", name: "Mercedes-Benz", founded: 1926, country: "de", headquarters: "Stuttgart", website: "https://www.mercedes-benz.com" },
    { id: "volkswagen", name: "Volkswagen", founded: 1937, country: "de", headquarters: "Wolfsburg", website: "https://www.volkswagen.com" },
    { id: "honda", name: "Honda", founded: 1948, country: "jp", headquarters: "Tokyo", website: "https://global.honda" },
    { id: "ford", name: "Ford", founded: 1903, country: "us", headquarters: "Dearborn", website: "https://www.ford.com" },
    { id: "audi", name: "Audi", founded: 1909, country: "de", headquarters: "Ingolstadt", website: "https://www.audi.com" },
    { id: "hyundai", name: "Hyundai", founded: 1967, country: "kr", headquarters: "Seoul", website: "https://www.hyundai.com" },
    { id: "kia", name: "Kia", founded: 1944, country: "kr", headquarters: "Seoul", website: "https://www.kia.com" },
    { id: "tesla", name: "Tesla", founded: 2003, country: "us", headquarters: "Austin", website: "https://www.tesla.com" },
    { id: "porsche", name: "Porsche", founded: 1931, country: "de", headquarters: "Stuttgart", website: "https://www.porsche.com" },
    { id: "chevrolet", name: "Chevrolet", founded: 1911, country: "us", headquarters: "Detroit", website: "https://www.chevrolet.com" },
    { id: "nissan", name: "Nissan", founded: 1933, country: "jp", headquarters: "Yokohama", website: "https://www.nissan-global.com" },
    { id: "byd", name: "BYD", founded: 2003, country: "cn", headquarters: "Shenzhen", website: "https://www.byd.com" },
    { id: "geely", name: "Geely", founded: 1997, country: "cn", headquarters: "Hangzhou", website: "https://www.geely.com" },
    { id: "chery", name: "Chery", founded: 1997, country: "cn", headquarters: "Wuhu", website: "https://www.chery.cn" },
    { id: "changan", name: "Changan", founded: 1862, country: "cn", headquarters: "Chongqing", website: "https://www.changan.com.cn" },
    { id: "greatwall", name: "Great Wall", founded: 1984, country: "cn", headquarters: "Baoding", website: "https://www.gwm.com.cn" },
    { id: "hongqi", name: "Hongqi", founded: 1958, country: "cn", headquarters: "Changchun", website: "https://www.hongqi-auto.com" },
    { id: "mg", name: "MG", founded: 1924, country: "cn", headquarters: "Shanghai", website: "https://www.mgmotor.com" },
    { id: "wuling", name: "Wuling", founded: 1958, country: "cn", headquarters: "Liuzhou", website: "https://www.wuling.com" },
    { id: "maruti", name: "Maruti Suzuki", founded: 1981, country: "in", headquarters: "New Delhi", website: "https://www.marutisuzuki.com" },
    { id: "tata", name: "Tata Motors", founded: 1945, country: "in", headquarters: "Mumbai", website: "https://www.tatamotors.com" },
    { id: "mahindra", name: "Mahindra & Mahindra", founded: 1945, country: "in", headquarters: "Mumbai", website: "https://www.mahindra.com" },
    { id: "leapmotor", name: "Leapmotor", founded: 2015, country: "cn", headquarters: "Hangzhou", website: "https://www.leapmotor.com" },
    { id: "volvo", name: "Volvo", founded: 1927, country: "se", headquarters: "Gothenburg", website: "https://www.volvocars.com" },
    { id: "peugeot", name: "Peugeot", founded: 1896, country: "fr", headquarters: "Paris", website: "https://www.peugeot.com" },
    { id: "renault", name: "Renault", founded: 1899, country: "fr", headquarters: "Boulogne-Billancourt", website: "https://www.renault.com" },
    { id: "citroen", name: "Citroën", founded: 1919, country: "fr", headquarters: "Saint-Ouen-sur-Seine", website: "https://www.citroen.com" },
    { id: "fiat", name: "Fiat", founded: 1899, country: "it", headquarters: "Turin", website: "https://www.fiat.com" },
    { id: "suzuki", name: "Suzuki", founded: 1909, country: "jp", headquarters: "Hamamatsu", website: "https://www.globalsuzuki.com" },
    { id: "mazda", name: "Mazda", founded: 1920, country: "jp", headquarters: "Hiroshima", website: "https://www.mazda.com" },
    { id: "subaru", name: "Subaru", founded: 1953, country: "jp", headquarters: "Tokyo", website: "https://www.subaru.jp" },
    { id: "opel", name: "Opel", founded: 1862, country: "de", headquarters: "Rüsselsheim", website: "https://www.opel.com" },
    { id: "skoda", name: "Škoda", founded: 1895, country: "cz", headquarters: "Mladá Boleslav", website: "https://www.skoda-auto.com" },
    { id: "dacia", name: "Dacia", founded: 1966, country: "ro", headquarters: "Mioveni", website: "https://www.dacia.com" },
    { id: "ferrari", name: "Ferrari", founded: 1947, country: "it", headquarters: "Maranello", website: "https://www.ferrari.com" },
    { id: "lamborghini", name: "Lamborghini", founded: 1963, country: "it", headquarters: "Sant'Agata Bolognese", website: "https://www.lamborghini.com" },
    { id: "jaguar", name: "Jaguar", founded: 1935, country: "gb", headquarters: "Coventry", website: "https://www.jaguar.com" },
    { id: "landrover", name: "Land Rover", founded: 1948, country: "gb", headquarters: "Coventry", website: "https://www.landrover.com" },
    { id: "alfaromeo", name: "Alfa Romeo", founded: 1910, country: "it", headquarters: "Turin", website: "https://www.alfaromeo.com" },
    { id: "lada", name: "Lada", founded: 1966, country: "ru", headquarters: "Tolyatti", website: "https://www.lada.ru" },
    { id: "lexus", name: "Lexus", founded: 1989, country: "jp", headquarters: "Nagoya", website: "https://www.lexus.com" },
    { id: "dodge", name: "Dodge", founded: 1900, country: "us", headquarters: "Auburn Hills", website: "https://www.dodge.com" },
    { id: "jeep", name: "Jeep", founded: 1941, country: "us", headquarters: "Toledo", website: "https://www.jeep.com" },
    { id: "cadillac", name: "Cadillac", founded: 1902, country: "us", headquarters: "Detroit", website: "https://www.cadillac.com" },
    { id: "buick", name: "Buick", founded: 1899, country: "us", headquarters: "Detroit", website: "https://www.buick.com" },
    { id: "lincoln", name: "Lincoln", founded: 1917, country: "us", headquarters: "Dearborn", website: "https://www.lincoln.com" },
    { id: "chrysler", name: "Chrysler", founded: 1925, country: "us", headquarters: "Auburn Hills", website: "https://www.chrysler.com" },
    { id: "gmc", name: "GMC", founded: 1911, country: "us", headquarters: "Detroit", website: "https://www.gmc.com" },
    { id: "rivian", name: "Rivian", founded: 2009, country: "us", headquarters: "Irvine", website: "https://www.rivian.com" },
    { id: "lucid", name: "Lucid", founded: 2007, country: "us", headquarters: "Newark", website: "https://www.lucidmotors.com" },
    { id: "nio", name: "NIO", founded: 2014, country: "cn", headquarters: "Shanghai", website: "https://www.nio.com" },
    { id: "xpeng", name: "XPeng", founded: 2014, country: "cn", headquarters: "Guangzhou", website: "https://www.xpeng.com" },
    { id: "liauto", name: "Li Auto", founded: 2015, country: "cn", headquarters: "Beijing", website: "https://www.lixiang.com" },
    { id: "xiaomi", name: "Xiaomi Auto", founded: 2021, country: "cn", headquarters: "Beijing", website: "https://www.xiaomiev.com" },
    { id: "zeekr", name: "Zeekr", founded: 2021, country: "cn", headquarters: "Ningbo", website: "https://www.zeekrglobal.com" },
    { id: "bestune", name: "Bestune", founded: 2006, country: "cn", headquarters: "Changchun", website: "https://www.bestune.com.cn" },
    { id: "force", name: "Force Motors", founded: 1958, country: "in", headquarters: "Pune", website: "https://www.forcemotors.com" },
    { id: "hindustan", name: "Hindustan Motors", founded: 1942, country: "in", headquarters: "Kolkata", website: "https://www.hindmotor.com" },
    { id: "rollsroyce", name: "Rolls-Royce", founded: 1906, country: "gb", headquarters: "Goodwood", website: "https://www.rolls-roycemotorcars.com" },
    { id: "bentley", name: "Bentley", founded: 1919, country: "gb", headquarters: "Crewe", website: "https://www.bentleymotors.com" },
    { id: "astonmartin", name: "Aston Martin", founded: 1913, country: "gb", headquarters: "Gaydon", website: "https://www.astonmartin.com" },
    { id: "lotus", name: "Lotus", founded: 1948, country: "gb", headquarters: "Hethel", website: "https://www.lotuscars.com" },
    { id: "mclaren", name: "McLaren", founded: 1963, country: "gb", headquarters: "Woking", website: "https://www.mclaren.com" },
    { id: "gac", name: "GAC", founded: 2008, country: "cn", headquarters: "Guangzhou", website: "https://www.gacmotor.com" },
    { id: "roewe", name: "Roewe", founded: 2006, country: "cn", headquarters: "Shanghai", website: "https://www.roewe.com.cn" },
    { id: "vauxhall", name: "Vauxhall", founded: 1857, country: "gb", headquarters: "Luton", website: "https://www.vauxhall.co.uk" },
    { id: "morgan", name: "Morgan", founded: 1910, country: "gb", headquarters: "Malvern", website: "https://www.morgan-motor.com" },
    { id: "mitsubishi", name: "Mitsubishi", founded: 1970, country: "jp", headquarters: "Tokyo", website: "https://www.mitsubishi-motors.com" },
    { id: "isuzu", name: "Isuzu", founded: 1937, country: "jp", headquarters: "Tokyo", website: "https://www.isuzu.co.jp" },
    { id: "daihatsu", name: "Daihatsu", founded: 1907, country: "jp", headquarters: "Ikeda", website: "https://www.daihatsu.com" },
] as const satisfies readonly { id: string; name: string; founded: number; country: string; headquarters: string; website: string }[]

export const CAR_COMPANY_IDS: readonly CarCompanyId[] = CAR_COMPANIES.map((company) => company.id)

/** Home-market currencies of the launch prices that are not in dollars. */
export const CAR_CURRENCIES = ["rm", "dm", "jpy", "gbp", "eur", "inr", "krw", "sek", "frf", "itl", "chf", "rub", "cny"] as const

export const CAR_BODIES = ["sedan", "coupe", "roadster", "tourer", "suv", "hatchback", "microcar", "minivan", "pickup"] as const

export const CAR_ENGINE_LAYOUTS = ["single", "inline2", "v2", "inline3", "inline4", "inline5", "inline6", "flat2", "flat4", "flat6", "flat12", "v6", "v8", "v10", "v12", "w12", "v16", "inline8", "electric"] as const

export const CAR_FUELS = ["petrol", "diesel", "hybrid", "plug_in_hybrid", "electric", "hydrogen"] as const

export const CAR_DRIVETRAINS = ["fwd", "rwd", "awd", "4wd"] as const

export const CAR_TRANSMISSIONS = ["manual", "automatic", "dct", "cvt"] as const

export const CAR_SEGMENTS = ["economy", "family", "luxury", "sports", "off_road", "utility"] as const

export const CAR_TAGS = ["icon", "racing", "pioneer", "record"] as const

/** Seat counts are grouped for filtering: 2, 3 or 4, 5, and 6 or more. */
export const CAR_SEAT_GROUPS = ["2", "3_4", "5", "6_plus"] as const

/**
 * Sort orders. The last three need data that not every car has (`priceUsd`, `torqueNm`, `zeroTo100`, `topSpeedKmh`, `weightKg`);
 * the page only offers a sort that at least one car has data for, and cars without the value come last.
 */
export const CAR_SORTS = [
    "year_asc",
    "year_desc",
    "name_asc",
    "hp_desc",
    "cc_desc",
    "price_asc",
    "price_desc",
    "torque_desc",
    "top_speed_desc",
    "acceleration_asc",
    "power_to_weight_desc",
] as const

/** Formats of the export card, in the order of its list. */
export const CAR_EXPORT_FORMATS = ["json", "jsonl", "csv", "tsv", "md", "html"] as const

/** A car is a classic when its first year of production is at least this many years ago. */
export const CLASSIC_AGE_YEARS = 30

/** The filters that pick values from a list (`countries` is also used by the company view). Each key is a field of `CarsFilters`. */
export const LIST_FILTER_KEYS = ["companies", "countries", "bodies", "layouts", "fuels", "drivetrains", "transmissions", "segments", "seats", "tags"] as const

export const RANGE_FILTER_KEYS = ["year", "hp", "cc", "price", "founded"] as const

/** What the catalog lists: the cars, or the companies that build them. */
export const CATALOG_VIEWS = ["cars", "companies"] as const

/** Sort orders of the company list. */
export const COMPANY_SORTS = ["name_asc", "founded_asc", "founded_desc", "models_desc"] as const

export const FLAG_FILTER_KEYS = ["classic", "inProduction"] as const

/** How many cars or companies a page lists: the choices of the "Show on page" filter. */
export const CAR_PAGE_SIZES = [5, 10, 30, 50, 100] as const

export const DEFAULT_PAGE_SIZE = 10

export const MAX_RANGE_VALUE = 1_000_000

export const EMPTY_RANGE = { min: null, max: null } as const

export const DEFAULT_CARS_FILTERS: CarsFilters = {
    search: "",
    companies: [],
    bodies: [],
    layouts: [],
    fuels: [],
    drivetrains: [],
    transmissions: [],
    segments: [],
    seats: [],
    tags: [],
    year: EMPTY_RANGE,
    hp: EMPTY_RANGE,
    cc: EMPTY_RANGE,
    price: EMPTY_RANGE,
    founded: EMPTY_RANGE,
    classic: false,
    inProduction: false,
    sort: "year_desc",
    view: "cars",
    countries: [],
    companySort: "founded_desc",
    pageSize: DEFAULT_PAGE_SIZE,
}
