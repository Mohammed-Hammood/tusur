// Unit tests of the Cars catalog: the data (ids, companies, figures, prices), the filters and their address, the
// saved filters, the select values, the exports and the parity of its translations.
// Run: npm run test:cars
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import {
    CAR_BODIES, CAR_COMPANIES, CAR_COMPANY_IDS, CAR_CURRENCIES, CAR_DRIVETRAINS, CAR_ENGINE_LAYOUTS, CAR_EXPORT_FORMATS, CAR_FUELS,
    CAR_SEAT_GROUPS, CAR_SEGMENTS, CAR_SORTS, CAR_TAGS, CAR_TRANSMISSIONS, CATALOG_VIEWS, COMPANY_SORTS, DEFAULT_CARS_FILTERS, CAR_PAGE_SIZES,
} from "../src/components/cars/constants/index.ts"
import { COMPANY_ICON_PATHS } from "../src/components/cars/constants/company-icons.ts"
import { CARS } from "../src/components/cars/lib/cars-data.ts"
import { COMPANY_ENTRIES, COMPANY_COUNTRIES, companyCountryCounts, filterCompanies } from "../src/components/cars/lib/company-list.ts"
import { EXPORT_COLUMNS, exportFileName, isExportFormat, serializeCars, toCsv, toExportRecord, toJson, toJsonl, toMarkdown, toTsv } from "../src/components/cars/lib/export-cars.ts"
import { serializeCompanies, toCompanyRecord } from "../src/components/cars/lib/export-companies.ts"
import { getCatalogFacts, CATALOG } from "../src/components/cars/lib/catalog-facts.ts"
import { getCompanyFacts } from "../src/components/cars/lib/company-facts.ts"
import {
    bestCarIds, carsByIds, compareToSearch, getCompareRows, MAX_COMPARE_CARS, parseCompareFromSearch, repairCompareIds, visibleRows,
} from "../src/components/cars/lib/compare.ts"
import { toCsvTable, toHtmlTable, toJsonLines } from "../src/components/cars/lib/export-tabular.ts"
import { facetCounts, filterCars, powerToWeight } from "../src/components/cars/lib/filter-cars.ts"
import { paginate } from "../src/components/cars/lib/paginate.ts"
import { filtersToSearch, parseFiltersFromSearch, parsePageFromSearch } from "../src/components/cars/lib/filters-url.ts"
import { formatNumber } from "../src/components/cars/lib/format-number.ts"
import { hasInflationData, priceInTodaysDollars } from "../src/components/cars/lib/inflation.ts"
import { normalizeSearch } from "../src/components/cars/lib/normalize-search.ts"
import { getNearbyCars, getRelatedCars } from "../src/components/cars/lib/related-cars.ts"
import { repairCarsFilters } from "../src/components/cars/lib/saved-filters.ts"
import { SELECT_ALL, SELECT_MULTIPLE, selectionFromValue, selectValue } from "../src/components/cars/lib/select-filter.ts"

const LOCALES = ["en", "ar", "fa", "es", "ru"]
const messages = Object.fromEntries(LOCALES.map((locale) => [
    locale,
    JSON.parse(readFileSync(new URL(`../public/locales/${locale}/cars.json`, import.meta.url), "utf8")),
]))
const thisYear = new Date().getFullYear()
const text = (car) => `${car.name} ${car.model} ${car.year}`

test("cars data: unique ids, valid companies, real years and safe ids", () => {
    assert.equal(new Set(CARS.map((car) => car.id)).size, CARS.length)
    for (const car of CARS) {
        assert.ok(CAR_COMPANY_IDS.includes(car.company), car.id)
        assert.ok(car.year >= 1900 && car.year <= thisYear, car.id)
        assert.match(car.id, /^[a-z0-9]+(_[a-z0-9]+)*$/)
        assert.ok(car.model.trim() && car.name.trim(), car.id)
    }
    for (const company of CAR_COMPANIES) assert.match(company.id, /^[a-z0-9]+$/)
    for (const id of CAR_COMPANY_IDS) assert.ok(CARS.filter((car) => car.company === id).length >= 1, id)
})

test("cars data: every car starts with a brand of its company", () => {
    // Toyota sold its first Crown and Master (1955) as "Toyopet".
    const brands = { bmw: ["BMW"], toyota: ["Toyota", "Toyopet"], mercedes: ["Mercedes-Benz"], volkswagen: ["Volkswagen"], honda: ["Honda"], ford: ["Ford"], porsche: ["Porsche"], chevrolet: ["Chevrolet"], nissan: ["Nissan"], byd: ["BYD"], geely: ["Geely"], chery: ["Chery"], changan: ["Changan"], greatwall: ["Great Wall"], hongqi: ["Hongqi"], mg: ["MG"], wuling: ["Wuling"], leapmotor: ["Leapmotor"], maruti: ["Maruti Suzuki"], tata: ["Tata"], mahindra: ["Mahindra"], audi: ["Audi"], hyundai: ["Hyundai"], kia: ["Kia"], tesla: ["Tesla"] }
    for (const car of CARS) assert.ok((brands[car.company] ?? [CAR_COMPANIES.find((company) => company.id === car.company).name.split(" ")[0]]).some((brand) => car.name.startsWith(`${brand} `)), car.id)
})

test("cars data: figures, fuels, engines and prices are consistent", () => {
    for (const car of CARS) {
        assert.ok(Number.isInteger(car.hp) && car.hp > 0, `${car.id} hp`)
        assert.ok(CAR_ENGINE_LAYOUTS.includes(car.engine.layout), car.id)
        assert.ok(CAR_FUELS.includes(car.fuel) && CAR_DRIVETRAINS.includes(car.drivetrain) && CAR_TRANSMISSIONS.includes(car.transmission) && CAR_SEGMENTS.includes(car.segment), car.id)
        assert.ok(Number.isInteger(car.seats) && car.seats >= 1 && car.seats <= 9, `${car.id} seats`)
        // only electric motors and fuel cells have no cubic capacity, and they always have an automatic gearbox
        const electric = car.fuel === "electric" || car.fuel === "hydrogen"
        assert.equal(car.engine.cc === 0, electric, `${car.id} electric`)
        assert.equal(car.engine.layout === "electric", car.engine.cc === 0, `${car.id} layout`)
        if (electric) assert.equal(car.transmission, "automatic", `${car.id} gearbox`)
        // the price is optional: a car without one is listed, but never matches a price range
        if (car.priceUsd !== undefined) assert.ok(Number.isInteger(car.priceUsd) && car.priceUsd > 0, `${car.id} priceUsd`)
        // before the first year of the price table (1913) no "price in today's dollars" is shown: that is fine
        if (car.priceLocal) assert.ok(CAR_CURRENCIES.includes(car.priceLocal.currency) && Number.isInteger(car.priceLocal.amount) && car.priceLocal.amount > 0, `${car.id} priceLocal`)
        if (car.endYear !== undefined) assert.ok(car.endYear >= car.year && car.endYear <= thisYear, `${car.id} endYear`)
        for (const tag of car.tags ?? []) assert.ok(CAR_TAGS.includes(tag), car.id)
        if (car.image) assert.match(car.image, /^(\/|https:\/\/)/, car.id)
        if (car.source) assert.match(car.source, /^https:\/\//, car.id)
    }
})

test("every company has a mark, a headquarters and an https website", () => {
    for (const company of CAR_COMPANIES) {
        if (COMPANY_ICON_PATHS[company.id]) assert.ok(/^[Mm]/.test(COMPANY_ICON_PATHS[company.id]), company.id)
        assert.ok(company.headquarters.trim(), company.id)
        assert.match(company.website, /^https:\/\//)
    }
})

test("prices in today's dollars grow with time", () => {
    assert.ok(priceInTodaysDollars(1000, 1950) > 1000)
    assert.equal(priceInTodaysDollars(1000, 1500), null)
})

test("filterCars: filters by company, range and search, and sorts", () => {
    const run = (filters) => filterCars(CARS, { ...DEFAULT_CARS_FILTERS, ...filters }, text)
    assert.equal(run({}).length, CARS.length)
    assert.ok(run({ companies: ["bmw"] }).every((car) => car.company === "bmw"))
    assert.ok(run({ year: { min: 1990, max: 1999 } }).every((car) => car.year >= 1990 && car.year <= 1999))
    assert.ok(run({ search: "BMW" }).length > 0)
    assert.equal(run({ search: "no such car anywhere" }).length, 0)
    const byPower = run({ sort: "hp_desc" })
    for (let i = 1; i < byPower.length; i++) assert.ok(byPower[i - 1].hp >= byPower[i].hp)
    const classic = run({ classic: true })
    assert.ok(classic.every((car) => thisYear - car.year >= 30))
})

test("facetCounts: counts what each value would show", () => {
    const counts = facetCounts(CARS, DEFAULT_CARS_FILTERS, text, "companies", thisYear)
    for (const id of CAR_COMPANY_IDS) assert.equal(counts[id], CARS.filter((car) => car.company === id).length)
    assert.equal(powerToWeight({ hp: 100 }), null)
})

test("filters in the address: round trip, ignoring what is not valid", () => {
    const filters = {
        ...DEFAULT_CARS_FILTERS,
        search: "crown", companies: ["toyota"], bodies: ["sedan"], layouts: ["v8"], fuels: ["petrol", "hybrid"], drivetrains: ["rwd"],
        transmissions: ["automatic"], segments: ["luxury"], seats: ["5", "6_plus"], tags: ["icon"],
        year: { min: 1960, max: 1999 }, hp: { min: 150, max: null }, cc: { min: null, max: 3000 }, price: { min: 1000, max: 50000 },
        classic: true, inProduction: true, sort: "hp_desc",
    }
    assert.deepEqual(parseFiltersFromSearch(filtersToSearch(filters)), filters)
    assert.equal(filtersToSearch(DEFAULT_CARS_FILTERS), "")
    assert.deepEqual(parseFiltersFromSearch("?year=1960-1990&hp=-200&cc=abc&classic=1&fuel=steam,diesel"), {
        ...DEFAULT_CARS_FILTERS, year: { min: 1960, max: 1990 }, hp: { min: null, max: 200 }, classic: true, fuels: ["diesel"],
    })
    assert.equal(parseFiltersFromSearch("?unknown=1"), null)
    assert.deepEqual(parseFiltersFromSearch("?company=nope").companies, [])
    // the company view keeps its own filters in the address
    const view = { ...DEFAULT_CARS_FILTERS, view: "companies", countries: ["jp"], founded: { min: 1950, max: null }, companySort: "models_desc" }
    assert.deepEqual(parseFiltersFromSearch(filtersToSearch(view)), view)
})

test("saved filters are repaired", () => {
    for (const raw of [undefined, null, 42, "text", [], true]) assert.deepEqual(repairCarsFilters(raw), DEFAULT_CARS_FILTERS)
    assert.deepEqual(
        repairCarsFilters({ search: 5, companies: ["bmw", "not_a_company", 7], bodies: "sedan", sort: "price" }),
        { ...DEFAULT_CARS_FILTERS, companies: ["bmw"] },
    )
    assert.deepEqual(repairCarsFilters({ year: { min: 1990, max: 1960 } }).year, { min: 1960, max: 1990 })
})

test("select values: All, one value, several", () => {
    assert.equal(selectValue([]), SELECT_ALL)
    assert.equal(selectValue(["bmw"]), "bmw")
    assert.equal(selectValue(["bmw", "ford"]), SELECT_MULTIPLE)
    assert.deepEqual(selectionFromValue(SELECT_ALL), [])
    assert.deepEqual(selectionFromValue(SELECT_MULTIPLE), [])
    assert.deepEqual(selectionFromValue(selectValue(["suv"])), ["suv"])
    // a Radix select item cannot have an empty value
    assert.notEqual(SELECT_ALL, "")
})

test("companies: list, filters and counts", () => {
    assert.equal(COMPANY_ENTRIES.length, CAR_COMPANIES.length)
    const run = (filters) => filterCompanies(COMPANY_ENTRIES, { search: "", countries: [], founded: { min: null, max: null }, companySort: "name_asc", ...filters }, ({ name }) => name)
    assert.equal(run({}).length, CAR_COMPANIES.length)
    assert.deepEqual(run({ countries: ["jp"] }).map(({ company }) => company.id).sort(), CAR_COMPANIES.filter((company) => company.country === "jp").map((company) => company.id).sort())
    assert.equal(run({ founded: { min: 1940, max: null } }).every(({ company }) => company.founded >= 1940), true)
    const counts = companyCountryCounts(COMPANY_ENTRIES, { search: "", countries: [], founded: { min: null, max: null }, companySort: "name_asc" }, ({ name }) => name)
    for (const country of COMPANY_COUNTRIES) assert.ok(counts[country] > 0)
})

test("related cars never include the car itself", () => {
    const car = CARS[0]
    assert.ok(!getRelatedCars(CARS, car).includes(car))
    assert.ok(!getNearbyCars(CARS, car, 5).includes(car))
})

test("search text is normalized", () => {
    assert.equal(normalizeSearch("ÉLAN Coupé"), "elan coupe")
})

test("numbers use Western digits in every language", () => {
    for (const locale of LOCALES) assert.equal(formatNumber(1984, locale), "1984")
    assert.notEqual(formatNumber(12500, "en", true), "12500")
})

test("export: JSON, JSON Lines and CSV of the catalog", () => {
    assert.deepEqual(JSON.parse(toJson(CARS)).map((car) => car.id), CARS.map((car) => car.id))
    assert.equal(toJsonl(CARS).trim().split("\n").length, CARS.length)
    assert.deepEqual([...EXPORT_COLUMNS].sort(), Object.keys(toExportRecord(CARS[0])).sort())
    assert.ok(toCsv(CARS).startsWith("﻿"))
    // a stand-in translator that returns the key: the exports do not depend on the wording of any language
    const t = (key) => key
    for (const format of CAR_EXPORT_FORMATS) {
        assert.ok(serializeCars(CARS.slice(0, 3), format, t, "en").length > 0, format)
        assert.ok(serializeCompanies(COMPANY_ENTRIES, format, t, "en").length > 0, format)
    }
    assert.equal(toCompanyRecord(COMPANY_ENTRIES[0]).models, CARS.filter((car) => car.company === COMPANY_ENTRIES[0].company.id).length)
})

test("export: a cell that starts like a formula is not run by a spreadsheet", () => {
    const csv = toCsvTable(["a"], [["=1+1"], ["+1"], ["@x"], ["fine"]])
    assert.ok(csv.includes("'=1+1") && csv.includes("'+1") && csv.includes("'@x"))
    assert.ok(!csv.includes("\n=1+1"))
})

test("translations: every language has the keys, placeholders and data texts of English", () => {
    const placeholders = (value) => (value.match(/\{\{\w+\}\}/g) ?? []).sort().join()
    const dataKeys = [
        ...CAR_BODIES.map((id) => `body_${id}`), ...CAR_ENGINE_LAYOUTS.map((id) => `layout_${id}`), ...CAR_SORTS.map((id) => `sort_${id}`),
        ...COMPANY_SORTS.map((id) => `company_sort_${id}`), ...CAR_EXPORT_FORMATS.map((id) => `export_format_${id}`), ...CATALOG_VIEWS.map((id) => `view_${id}`),
        ...CAR_COMPANIES.map((company) => `country_${company.country}`), ...CAR_COMPANIES.map((company) => `hq_${company.id}`),
        ...CAR_FUELS.map((id) => `fuel_${id}`), ...CAR_DRIVETRAINS.map((id) => `drive_${id}`), ...CAR_TRANSMISSIONS.map((id) => `gearbox_${id}`),
        ...CAR_SEGMENTS.map((id) => `segment_${id}`), ...CAR_SEAT_GROUPS.map((id) => `seats_${id}`), ...CAR_TAGS.map((id) => `tag_${id}`),
        ...CAR_CURRENCIES.map((id) => `currency_${id}`),
    ]
    for (const locale of LOCALES) {
        const own = messages[locale]
        assert.deepEqual(Object.keys(own).sort(), Object.keys(messages.en).sort(), `${locale} keys`)
        for (const key of Object.keys(own)) {
            assert.match(key, /^[a-z0-9_]+$/, `${locale} ${key}`)
            assert.ok(own[key].trim(), `${locale} ${key} is empty`)
            assert.equal(placeholders(own[key]), placeholders(messages.en[key]), `${locale} ${key} placeholders`)
        }
        assert.deepEqual(dataKeys.filter((key) => !own[key]?.trim()), [], `${locale} data texts`)
        // `count` is reserved by i18next for plurals: the numbers use `total`
        assert.ok(!/\{\{count\}\}/.test(JSON.stringify(own)), locale)
    }
})

// ---- a stand-in car, for tests that need exact figures
const car = (overrides) => ({
    name: "BMW X", company: "bmw", model: "X", year: 2000, body: "sedan", engine: { cc: 1000, layout: "inline4" }, hp: 100,
    fuel: "petrol", drivetrain: "rwd", transmission: "manual", seats: 5, segment: "family", ...overrides,
})
const t = (key, options) => (options ? `${key}:${Object.values(options).join("/")}` : key)

test("company facts: ranges, standout cars, ties and nothing", () => {
    const none = getCompanyFacts([])
    assert.equal(none.count, 0)
    assert.deepEqual(none.years, { min: null, max: null })
    for (const key of ["oldest", "newest", "mostPowerful", "fastest", "quickest"]) assert.equal(none[key], null)
    const facts = getCompanyFacts([
        car({ id: "a", name: "BMW A", year: 1960, hp: 50, priceUsd: 1000, topSpeedKmh: 120, zeroTo100: 14 }),
        car({ id: "b", name: "BMW B", year: 1990, hp: 300, priceUsd: 50000, topSpeedKmh: 250, zeroTo100: 5.5 }),
        car({ id: "c", name: "BMW C", year: 2020, hp: 150 }),
    ])
    assert.deepEqual(facts.years, { min: 1960, max: 2020 })
    assert.deepEqual(facts.price, { min: 1000, max: 50000 })
    assert.deepEqual([facts.oldest.id, facts.newest.id, facts.mostPowerful.id, facts.fastest.id, facts.quickest.id], ["a", "c", "b", "b", "b"])
    // ties are settled by year and name, whatever the order of the data
    const a = car({ id: "a", name: "BMW A", year: 1990, hp: 200 }), b = car({ id: "b", name: "BMW B", year: 1990, hp: 200 })
    const older = car({ id: "o", name: "BMW Z", year: 1980, hp: 200 })
    assert.equal(getCompanyFacts([b, a]).oldest.id, "a")
    assert.equal(getCompanyFacts([older, b, a]).mostPowerful.id, "o")
    // the most common body types and fuels come first
    const common = getCompanyFacts([
        car({ id: "1", name: "BMW 1", body: "coupe", fuel: "diesel" }), car({ id: "2", name: "BMW 2", fuel: "petrol" }),
        car({ id: "3", name: "BMW 3", fuel: "petrol" }), car({ id: "4", name: "BMW 4", body: "suv", fuel: "electric" }),
    ])
    assert.deepEqual(common.bodies, ["sedan", "coupe", "suv"])
    assert.deepEqual(common.fuels, ["petrol", "diesel", "electric"])
    for (const id of CAR_COMPANY_IDS) {
        const own = getCompanyFacts(CARS.filter((item) => item.company === id))
        assert.equal(own.oldest.year, own.years.min, id)
        assert.equal(own.mostPowerful.hp, own.hp.max, id)
    }
})

test("catalog facts: limits, offered sorts and values", () => {
    const facts = getCatalogFacts([
        car({ id: "a", year: 1950, hp: 30, engine: { cc: 700, layout: "inline4" } }),
        car({ id: "b", year: 2020, hp: 400, engine: { cc: 0, layout: "electric" }, fuel: "electric" }),
        car({ id: "c", year: 1990, hp: 120, engine: { cc: 3000, layout: "v6" } }),
    ])
    assert.deepEqual(facts.cc, { min: 700, max: 3000 })
    assert.deepEqual(facts.year, { min: 1950, max: 2020 })
    assert.ok(!getCatalogFacts([car({ id: "a" })]).sorts.includes("torque_desc"))
    assert.ok(getCatalogFacts([car({ id: "a", torqueNm: 200 })]).sorts.includes("torque_desc"))
    assert.ok(getCatalogFacts([car({ id: "a", weightKg: 1000 })]).sorts.includes("power_to_weight_desc"))
    assert.equal(getCatalogFacts([car({ id: "a", endYear: 2001 })]).hasEndYear, true)
    assert.equal(CATALOG.year.min, Math.min(...CARS.map((item) => item.year)))
    assert.equal(CATALOG.values.companies.size, CAR_COMPANIES.length)
})

test("export: CSV quoting, TSV, Markdown, HTML and file names", () => {
    const base = car({ id: "test_one", name: "Test One" })
    const full = car({ id: "test_full", name: "Test Full", endYear: 1998, tags: ["icon", "racing"], torqueNm: 200, weightKg: 1250 })
    const rows = (text) => text.replace(/^\uFEFF/, "").split("\r\n")
    assert.equal(rows(toCsv([base, full]))[0], EXPORT_COLUMNS.join(","))
    assert.equal(rows(toCsv([base, full])).length, 4)
    assert.ok(rows(toCsv([full]))[1].includes("icon|racing"))
    assert.ok(toCsv([car({ id: "q", name: 'Say "hi", ok' })]).includes('"Say ""hi"", ok"'))
    assert.ok(toCsv([car({ id: "f", name: "=SUM(A1)", model: "@x" })]).includes("'=SUM(A1)"))
    const tsv = toTsv([base, full]).split("\n")
    assert.equal(tsv[0], EXPORT_COLUMNS.join("\t"))
    for (const line of tsv.slice(0, 3)) assert.equal(line.split("\t").length, EXPORT_COLUMNS.length)
    assert.ok(toTsv([car({ id: "x", name: "a\tb\nc" })]).includes("a b c"))
    const md = toMarkdown([base, full], t, "en").trimEnd().split("\n")
    assert.equal(md.length, 4)
    assert.ok(toMarkdown([car({ id: "p", name: "A|B" })], t, "en").includes("A\\|B"))
    for (const format of CAR_EXPORT_FORMATS) assert.equal(exportFileName(format), `cars.${format}`)
    assert.equal(exportFileName("csv", "companies"), "companies.csv")
    assert.ok(isExportFormat("csv") && !isExportFormat("xml"))
    assert.equal(toJsonLines([]), "")
    const html = toHtmlTable("<T>", ["a&b"], [['"x"<script>']], "ar")
    assert.ok(html.includes('lang="ar" dir="rtl"') && html.includes("&lt;T&gt;") && html.includes("a&amp;b") && !html.includes("<script>"))
    assert.deepEqual(JSON.parse(toJson([])), [])
    for (const format of CAR_EXPORT_FORMATS) assert.equal(typeof serializeCompanies([], format, t, "en"), "string")
})

// ---- comparison
test("compare: ids are repaired, limited and kept in the address", () => {
    const [a, b, c, d] = CARS.map((item) => item.id)
    assert.deepEqual(repairCompareIds([a, a, "nope", 5, b]), [a, b])
    assert.deepEqual(repairCompareIds([a, b, c, d]), [a, b, c])
    assert.equal(MAX_COMPARE_CARS, 3)
    for (const raw of [undefined, null, 42, "text", {}]) assert.deepEqual(repairCompareIds(raw), [])
    assert.deepEqual(repairCompareIds({ ids: [b] }), [b])
    assert.equal(compareToSearch([]), "")
    assert.deepEqual(parseCompareFromSearch(compareToSearch([a, b])), [a, b])
    assert.deepEqual(parseCompareFromSearch("?cars=nope,,"), [])
    assert.equal(parseCompareFromSearch("?q=x"), null)
    assert.deepEqual(carsByIds([b, a]).map((item) => item.id), [b, a])
})

test("compare: rows mark the best value, and leave out figures no car has", () => {
    const slow = car({ id: "slow", hp: 100, zeroTo100: 12, priceUsd: 900 })
    const fast = car({ id: "fast", hp: 300, zeroTo100: 5, priceUsd: 5000, torqueNm: 400 })
    const rows = getCompareRows(t, "en")
    const row = (id) => rows.find((item) => item.id === id)
    assert.deepEqual([...bestCarIds(row("power"), [slow, fast])], ["fast"])
    // for the time to 100 and the price, lower is better
    assert.deepEqual([...bestCarIds(row("acceleration"), [slow, fast])], ["fast"])
    assert.deepEqual([...bestCarIds(row("price"), [slow, fast])], ["slow"])
    // nothing stands out when the values are equal, when only one car has the figure, or the row has no figures
    assert.equal(bestCarIds(row("power"), [slow, car({ id: "same", hp: 100 })]).size, 0)
    assert.equal(bestCarIds(row("power"), [slow, car({ id: "same2", hp: 100 }), car({ id: "same3", hp: 100 })]).size, 0)
    assert.equal(bestCarIds(row("torque"), [slow, fast]).size, 0)
    assert.equal(bestCarIds(row("fuel"), [slow, fast]).size, 0)
    const shown = visibleRows(rows, [slow, car({ id: "x" })]).map((item) => item.id)
    assert.ok(!shown.includes("torque") && !shown.includes("top_speed") && shown.includes("power"))
    assert.ok(visibleRows(rows, [fast]).some((item) => item.id === "torque"))
})

test("compare: every real car has a text for the rows that every car has", () => {
    const rows = getCompareRows(t, "en")
    for (const item of CARS) for (const id of ["company", "year", "model", "body", "engine", "power", "fuel", "drivetrain", "transmission", "seats", "segment"]) {
        assert.notEqual(rows.find((row) => row.id === id).text(item), null, `${item.id} ${id}`)
    }
})

test("pagination: page sizes, default, slicing and clamping", () => {
    assert.deepEqual([...CAR_PAGE_SIZES], [5, 10, 30, 50, 100])
    assert.equal(DEFAULT_CARS_FILTERS.pageSize, 10)
    const items = Array.from({ length: 23 }, (_, i) => i)
    assert.deepEqual(paginate(items, 1, 10), { items: items.slice(0, 10), page: 1, totalPages: 3 })
    assert.equal(paginate(items, 3, 10).items.length, 3)
    assert.equal(paginate(items, 99, 10).page, 3)
    assert.equal(paginate(items, 0, 10).page, 1)
    assert.deepEqual(paginate([], 1, 10), { items: [], page: 1, totalPages: 1 })
})

test("pagination: limit and page in the address, bad values repaired", () => {
    const filters = { ...DEFAULT_CARS_FILTERS, pageSize: 30 }
    const search = filtersToSearch(filters, 2)
    assert.equal(parseFiltersFromSearch(search).pageSize, 30)
    assert.equal(parsePageFromSearch(search), 2)
    assert.equal(filtersToSearch(DEFAULT_CARS_FILTERS, 1), "")
    assert.equal(parseFiltersFromSearch("?limit=7").pageSize, 10)
    assert.equal(parsePageFromSearch("?page=-3"), 1)
    assert.equal(repairCarsFilters({ ...DEFAULT_CARS_FILTERS, pageSize: 7 }).pageSize, 10)
    assert.equal(repairCarsFilters({ ...DEFAULT_CARS_FILTERS, pageSize: 50 }).pageSize, 50)
})
