/**
 * Units of the unit converter, grouped by category.
 * - `factor`: how many base units one unit is (1 km = 1000 m): value_in_base = value × factor.
 * - `toBase` / `fromBase`: for the units that are not a simple multiple (temperature, fuel consumption).
 * - Names are translated in unit-converter.json under `unit_<category>_<id>`, categories under `category_<id>`.
 * Exact definitions are used where they exist (inch = 25.4 mm, pound = 0.45359237 kg, ...).
 */

export const UNIT_CATEGORIES = [
    "length", "area", "volume", "mass", "temperature", "time", "speed", "acceleration",
    "data", "data_rate", "pressure", "energy", "power", "force", "torque", "angle",
    "frequency", "fuel", "density", "flow", "charge", "typography",
] as const

export type UnitCategoryT = (typeof UNIT_CATEGORIES)[number]

export type UnitDefT = {
    id: string
    /** Symbol shown next to numbers ("km", "°C"). Not translated. */
    symbol: string
    factor?: number
    toBase?: (value: number) => number
    fromBase?: (value: number) => number
}

export type UnitCategoryDefT = {
    id: UnitCategoryT
    /** Units chosen when the category is opened for the first time. */
    from: string
    to: string
    units: UnitDefT[]
}

const u = (id: string, symbol: string, factor: number): UnitDefT => ({ id, symbol, factor })

const KELVIN = 273.15
const MILE = 1609.344
const US_GALLON = 3.785411784
const UK_GALLON = 4.54609
const FT_LBF = 1.3558179483314004

/** L/100 km and km/L are the inverse of each other; 0 stays 0 instead of becoming Infinity. */
const per100 = (value: number) => (value === 0 ? 0 : 100 / value)

export const UNIT_DEFS: UnitCategoryDefT[] = [
    {
        id: "length", from: "km", to: "mi", units: [
            u("nm", "nm", 1e-9),
            u("um", "µm", 1e-6),
            u("mm", "mm", 1e-3),
            u("cm", "cm", 0.01),
            u("dm", "dm", 0.1),
            u("m", "m", 1),
            u("km", "km", 1000),
            u("in", "in", 0.0254),
            u("ft", "ft", 0.3048),
            u("yd", "yd", 0.9144),
            u("mi", "mi", MILE),
            u("nmi", "NM", 1852),
            u("mil", "mil", 0.0000254),
            u("hand", "hh", 0.1016),
            u("fathom", "ftm", 1.8288),
            u("chain", "ch", 20.1168),
            u("furlong", "fur", 201.168),
            u("league", "lea", 4828.032),
            u("angstrom", "Å", 1e-10),
            u("au", "AU", 149597870700),
            u("ly", "ly", 9460730472580800),
            u("pc", "pc", 3.0856775814913673e16),
        ],
    },
    {
        id: "area", from: "m2", to: "ft2", units: [
            u("mm2", "mm²", 1e-6),
            u("cm2", "cm²", 1e-4),
            u("m2", "m²", 1),
            u("are", "a", 100),
            u("dunam", "dunam", 1000),
            u("dunam_iq", "dunam (IQ)", 2500),
            u("ha", "ha", 1e4),
            u("km2", "km²", 1e6),
            u("in2", "in²", 0.00064516),
            u("ft2", "ft²", 0.09290304),
            u("yd2", "yd²", 0.83612736),
            u("acre", "ac", 4046.8564224),
            u("mi2", "mi²", MILE * MILE),
        ],
    },
    {
        id: "volume", from: "l", to: "us_gal", units: [
            u("ml", "mL", 0.001),
            u("cl", "cL", 0.01),
            u("dl", "dL", 0.1),
            u("l", "L", 1),
            u("cm3", "cm³", 0.001),
            u("m3", "m³", 1000),
            u("in3", "in³", 0.016387064),
            u("ft3", "ft³", 28.316846592),
            u("yd3", "yd³", 764.554857984),
            u("us_tsp", "tsp", US_GALLON / 768),
            u("us_tbsp", "tbsp", US_GALLON / 256),
            u("us_floz", "fl oz", US_GALLON / 128),
            u("us_cup", "cup", US_GALLON / 16),
            u("metric_cup", "cup (metric)", 0.25),
            u("us_pt", "pt", US_GALLON / 8),
            u("us_qt", "qt", US_GALLON / 4),
            u("us_gal", "gal", US_GALLON),
            u("uk_floz", "fl oz (UK)", UK_GALLON / 160),
            u("uk_pt", "pt (UK)", UK_GALLON / 8),
            u("uk_qt", "qt (UK)", UK_GALLON / 4),
            u("uk_gal", "gal (UK)", UK_GALLON),
            u("bbl", "bbl", 158.987294928),
        ],
    },
    {
        id: "mass", from: "kg", to: "lb", units: [
            u("ug", "µg", 1e-9),
            u("mg", "mg", 1e-6),
            u("ct", "ct", 0.0002),
            u("g", "g", 0.001),
            u("kg", "kg", 1),
            u("q", "q", 100),
            u("t", "t", 1000),
            u("gr", "gr", 0.00006479891),
            u("oz", "oz", 0.028349523125),
            u("ozt", "oz t", 0.0311034768),
            u("lb", "lb", 0.45359237),
            u("st", "st", 6.35029318),
            u("short_ton", "ton (US)", 907.18474),
            u("long_ton", "ton (UK)", 1016.0469088),
        ],
    },
    {
        id: "temperature", from: "c", to: "f", units: [
            { id: "c", symbol: "°C", toBase: v => v + KELVIN, fromBase: k => k - KELVIN },
            { id: "f", symbol: "°F", toBase: v => (v + 459.67) * 5 / 9, fromBase: k => k * 9 / 5 - 459.67 },
            { id: "k", symbol: "K", toBase: v => v, fromBase: k => k },
            { id: "r", symbol: "°R", toBase: v => v * 5 / 9, fromBase: k => k * 9 / 5 },
            { id: "re", symbol: "°Ré", toBase: v => v * 1.25 + KELVIN, fromBase: k => (k - KELVIN) * 0.8 },
        ],
    },
    {
        id: "time", from: "h", to: "min", units: [
            u("ns", "ns", 1e-9),
            u("us", "µs", 1e-6),
            u("ms", "ms", 1e-3),
            u("s", "s", 1),
            u("min", "min", 60),
            u("h", "h", 3600),
            u("d", "d", 86400),
            u("wk", "wk", 604800),
            // average Gregorian month and year (365.2425 days)
            u("mo", "mo", 2629746),
            u("yr", "yr", 31556952),
            u("decade", "dec", 315569520),
            u("century", "c.", 3155695200),
            u("millennium", "ka", 31556952000),
        ],
    },
    {
        id: "speed", from: "kmh", to: "mph", units: [
            u("mps", "m/s", 1),
            u("kmh", "km/h", 1 / 3.6),
            u("kms", "km/s", 1000),
            u("fps", "ft/s", 0.3048),
            u("mph", "mph", 0.44704),
            u("kn", "kn", 1852 / 3600),
            // speed of sound in dry air at 15 °C, sea level
            u("mach", "Mach", 340.294),
            u("c", "c", 299792458),
        ],
    },
    {
        id: "acceleration", from: "mps2", to: "g0", units: [
            u("mps2", "m/s²", 1),
            u("gal", "Gal", 0.01),
            u("fps2", "ft/s²", 0.3048),
            u("g0", "g", 9.80665),
        ],
    },
    {
        id: "data", from: "gb", to: "mb", units: [
            u("bit", "bit", 1),
            u("kbit", "kbit", 1e3),
            u("mbit", "Mbit", 1e6),
            u("gbit", "Gbit", 1e9),
            u("tbit", "Tbit", 1e12),
            u("byte", "B", 8),
            u("kb", "kB", 8e3),
            u("mb", "MB", 8e6),
            u("gb", "GB", 8e9),
            u("tb", "TB", 8e12),
            u("pb", "PB", 8e15),
            u("kib", "KiB", 8 * 1024),
            u("mib", "MiB", 8 * 1024 ** 2),
            u("gib", "GiB", 8 * 1024 ** 3),
            u("tib", "TiB", 8 * 1024 ** 4),
            u("pib", "PiB", 8 * 1024 ** 5),
        ],
    },
    {
        id: "data_rate", from: "mbps", to: "mbyteps", units: [
            u("bps", "bit/s", 1),
            u("kbps", "kbit/s", 1e3),
            u("mbps", "Mbit/s", 1e6),
            u("gbps", "Gbit/s", 1e9),
            u("tbps", "Tbit/s", 1e12),
            u("byteps", "B/s", 8),
            u("kbyteps", "kB/s", 8e3),
            u("mbyteps", "MB/s", 8e6),
            u("gbyteps", "GB/s", 8e9),
            u("kibps", "KiB/s", 8 * 1024),
            u("mibps", "MiB/s", 8 * 1024 ** 2),
            u("gibps", "GiB/s", 8 * 1024 ** 3),
        ],
    },
    {
        id: "pressure", from: "bar", to: "psi", units: [
            u("pa", "Pa", 1),
            u("hpa", "hPa", 100),
            u("kpa", "kPa", 1000),
            u("mpa", "MPa", 1e6),
            u("mbar", "mbar", 100),
            u("bar", "bar", 1e5),
            u("atm", "atm", 101325),
            u("at", "at", 98066.5),
            u("psi", "psi", 6894.757293168361),
            u("torr", "Torr", 101325 / 760),
            u("mmhg", "mmHg", 133.322387415),
            u("inhg", "inHg", 3386.389),
        ],
    },
    {
        id: "energy", from: "kcal", to: "kj", units: [
            u("j", "J", 1),
            u("kj", "kJ", 1e3),
            u("mj", "MJ", 1e6),
            u("cal", "cal", 4.184),
            u("kcal", "kcal", 4184),
            u("wh", "Wh", 3600),
            u("kwh", "kWh", 3.6e6),
            u("ev", "eV", 1.602176634e-19),
            u("btu", "BTU", 1055.05585262),
            u("therm", "thm", 105505585.262),
            u("ftlbf", "ft·lbf", FT_LBF),
            u("erg", "erg", 1e-7),
        ],
    },
    {
        id: "power", from: "kw", to: "hp", units: [
            u("mw", "mW", 1e-3),
            u("w", "W", 1),
            u("kw", "kW", 1e3),
            u("megaw", "MW", 1e6),
            u("gw", "GW", 1e9),
            u("hp", "hp", 745.6998715822702),
            u("ps", "PS", 735.49875),
            u("btuh", "BTU/h", 0.29307107017222),
            u("kcalh", "kcal/h", 4184 / 3600),
            u("ftlbfs", "ft·lbf/s", FT_LBF),
            u("tr", "TR", 3516.8528420667),
        ],
    },
    {
        id: "force", from: "n", to: "kgf", units: [
            u("mn", "mN", 1e-3),
            u("n", "N", 1),
            u("kn", "kN", 1e3),
            u("dyn", "dyn", 1e-5),
            u("kgf", "kgf", 9.80665),
            u("lbf", "lbf", 4.4482216152605),
            u("pdl", "pdl", 0.138254954376),
        ],
    },
    {
        id: "torque", from: "nm", to: "lbfft", units: [
            u("ncm", "N·cm", 0.01),
            u("nm", "N·m", 1),
            u("knm", "kN·m", 1e3),
            u("kgfm", "kgf·m", 9.80665),
            u("lbfft", "lbf·ft", FT_LBF),
            u("lbfin", "lbf·in", FT_LBF / 12),
            u("ozfin", "ozf·in", FT_LBF / 192),
        ],
    },
    {
        id: "angle", from: "deg", to: "rad", units: [
            u("deg", "°", 1),
            u("arcmin", "′", 1 / 60),
            u("arcsec", "″", 1 / 3600),
            u("rad", "rad", 180 / Math.PI),
            u("mrad", "mrad", 0.18 / Math.PI),
            u("grad", "gon", 0.9),
            u("turn", "tr", 360),
        ],
    },
    {
        id: "frequency", from: "hz", to: "rpm", units: [
            u("hz", "Hz", 1),
            u("khz", "kHz", 1e3),
            u("mhz", "MHz", 1e6),
            u("ghz", "GHz", 1e9),
            u("thz", "THz", 1e12),
            u("rpm", "rpm", 1 / 60),
        ],
    },
    {
        id: "fuel", from: "l100km", to: "mpg_us", units: [
            u("kml", "km/L", 1),
            { id: "l100km", symbol: "L/100 km", toBase: per100, fromBase: per100 },
            u("mpl", "mi/L", MILE / 1000),
            u("mpg_us", "mpg (US)", MILE / 1000 / US_GALLON),
            u("mpg_uk", "mpg (UK)", MILE / 1000 / UK_GALLON),
        ],
    },
    {
        id: "density", from: "gcm3", to: "kgm3", units: [
            u("kgm3", "kg/m³", 1),
            u("gl", "g/L", 1),
            u("gcm3", "g/cm³", 1000),
            u("kgl", "kg/L", 1000),
            u("lbft3", "lb/ft³", 16.018463373960138),
            u("lbin3", "lb/in³", 27679.904710203125),
            u("lbgal", "lb/gal", 119.82642731689663),
            u("ozin3", "oz/in³", 1729.9940443876953),
        ],
    },
    {
        id: "flow", from: "lpm", to: "us_gpm", units: [
            u("lps", "L/s", 1),
            u("lpm", "L/min", 1 / 60),
            u("lph", "L/h", 1 / 3600),
            u("m3s", "m³/s", 1000),
            u("m3h", "m³/h", 1000 / 3600),
            u("us_gpm", "gal/min", US_GALLON / 60),
            u("uk_gpm", "gal/min (UK)", UK_GALLON / 60),
            u("cfm", "ft³/min", 28.316846592 / 60),
            u("cfs", "ft³/s", 28.316846592),
        ],
    },
    {
        id: "charge", from: "mah", to: "c", units: [
            u("uc", "µC", 1e-6),
            u("mc", "mC", 1e-3),
            u("c", "C", 1),
            u("mah", "mAh", 3.6),
            u("ah", "Ah", 3600),
        ],
    },
    {
        // CSS units: 96 px = 1 in = 72 pt
        id: "typography", from: "px", to: "pt", units: [
            u("px", "px", 1),
            u("pt", "pt", 96 / 72),
            u("pica", "pc", 16),
            u("mm", "mm", 96 / 25.4),
            u("cm", "cm", 96 / 2.54),
            u("in", "in", 96),
        ],
    },
]

export const DEFAULT_UNIT_CATEGORY: UnitCategoryT = "length"
/** Conversions kept in the recent actions. */
export const UNIT_HISTORY_LIMIT = 10
export const UNIT_DECIMALS = ["auto", "0", "2", "4", "6", "10"] as const
/** Longest value the input accepts (characters). */
export const UNIT_VALUE_MAX_LENGTH = 20

export const isUnitCategory = (value: unknown): value is UnitCategoryT =>
    typeof value === "string" && (UNIT_CATEGORIES as readonly string[]).includes(value)

/** "length" / "LENGTH" in the address -> the category (null when it is not one). */
export function parseUnitCategory(param: string | undefined): UnitCategoryT | null {
    const value = decodeURIComponent(param ?? "").toLowerCase().replace(/-/g, "_")
    return isUnitCategory(value) ? value : null
}

/** The category in the address: "data_rate" is written "data-rate". */
export const categorySlug = (category: UnitCategoryT): string => category.replace(/_/g, "-")

export const unitCategory = (id: UnitCategoryT): UnitCategoryDefT => UNIT_DEFS.find(category => category.id === id)!

export const isUnitOf = (category: UnitCategoryT, unit: unknown): unit is string =>
    typeof unit === "string" && unitCategory(category).units.some(item => item.id === unit)

