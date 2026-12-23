// Checks a JSON file of companies and cars (from a researcher) and adds it to the Cars catalog.
//
//   node --import ./tests/resolve-ts.mjs scripts/import-cars.mjs imports/kia.json           # check only (dry run)
//   node --import ./tests/resolve-ts.mjs scripts/import-cars.mjs imports/kia.json --write   # check, then add
//
// (or: npm run import:cars -- imports/kia.json [--write])
//
// --skip-bad-cars: a car with an error is left out (listed as SKIPPED) and the rest is imported; company errors still stop it.
//
// File shape: { "company": {...} | "companies": [...], "cars": [...], "notes": [...] }
// Errors stop the import (nothing is written). Warnings are things to look at by hand (a wrong figure the script
// cannot know). With --write the script adds the companies to constants/index.ts, the cars to lib/cars-data.ts and
// an English `hq_<id>` text to the five locale files (translate those afterwards).
import { readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import path from "node:path"
import {
    CAR_BODIES, CAR_COMPANIES, CAR_CURRENCIES, CAR_DRIVETRAINS, CAR_ENGINE_LAYOUTS, CAR_FUELS, CAR_SEGMENTS, CAR_TAGS, CAR_TRANSMISSIONS,
} from "../src/components/cars/constants/index.ts"
import { CARS } from "../src/components/cars/lib/cars-data.ts"
import { hasInflationData } from "../src/components/cars/lib/inflation.ts"

const ROOT = path.resolve(fileURLToPath(import.meta.url), "../..")
const CARS_DIR = path.join(ROOT, "src/components/cars")
const LOCALES = ["en", "ar", "es", "fa", "ru"]

const args = process.argv.slice(2)
const write = args.includes("--write")
const skipBad = args.includes("--skip-bad-cars")
const file = args.find((arg) => !arg.startsWith("--"))
if (!file) {
    console.error("Usage: npm run import:cars -- <file.json> [--write]")
    process.exit(2)
}

const errors = []
const warnings = []
const notes = []
const error = (message) => errors.push(message)
const warn = (message) => warnings.push(message)

/** `[https://x.com](https://x.com)` -> `https://x.com`, in every string of the file (a common copy-paste artefact). */
let markdownLinks = 0
const clean = (value) => {
    if (typeof value === "string") {
        const text = value.replace(/\[([^\]]*)\]\((https?:[^)]*(?:\([^)]*\))?[^)]*)\)/g, (_, label, url) => {
            markdownLinks += 1
            return label.startsWith("http") ? label : url
        })
        return text.trim()
    }
    if (Array.isArray(value)) return value.map(clean)
    if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clean(item)]))
    return value
}

let data
try {
    data = clean(JSON.parse(readFileSync(file, "utf8")))
} catch (cause) {
    console.error(`Cannot read ${file} as JSON: ${cause.message}`)
    process.exit(2)
}
if (markdownLinks) notes.push(`${markdownLinks} Markdown link(s) turned into plain URLs`)

const companiesIn = [...(data.company ? [data.company] : []), ...(Array.isArray(data.companies) ? data.companies : [])]
const carsIn = Array.isArray(data.cars) ? data.cars : []
if (!companiesIn.length && !carsIn.length) error("the file has no `company`/`companies` and no `cars`")

// Countries with a flag are the supported ones.
const flagSource = readFileSync(path.join(CARS_DIR, "company/country-flag-ui.tsx"), "utf8")
const COUNTRIES = [...flagSource.matchAll(/^ {4}([a-z]{2}): \(/gm)].map((match) => match[1])

const COMPANY_KEYS = ["id", "name", "founded", "country", "headquarters", "website"]
const CAR_KEYS = [
    "id", "name", "company", "model", "year", "endYear", "body", "engine", "hp", "fuel", "drivetrain", "transmission", "seats", "segment",
    "priceUsd", "priceLocal", "tags", "torqueNm", "topSpeedKmh", "zeroTo100", "weightKg", "source",
]
const IGNORED_KEYS = ["image", "imageCredit", "imageLicense"]

const isInt = (value) => Number.isInteger(value)
const isPositive = (value) => typeof value === "number" && Number.isFinite(value) && value > 0
const thisYear = new Date().getFullYear()

// --- companies ------------------------------------------------------------------------------------------------------
const knownCompanies = new Map(CAR_COMPANIES.map((company) => [company.id, company]))
const newCompanies = []
for (const company of companiesIn) {
    const label = `company ${company.id ?? "?"}`
    for (const key of Object.keys(company)) if (!COMPANY_KEYS.includes(key)) warn(`${label}: field "${key}" is not used and was ignored`)
    if (typeof company.id !== "string" || !/^[a-z0-9]+$/.test(company.id)) {
        error(`${label}: id must be lowercase letters and digits only${typeof company.id === "string" ? ` (try "${company.id.toLowerCase().replace(/[^a-z0-9]/g, "")}")` : ""}`)
        continue
    }
    const existing = knownCompanies.get(company.id)
    if (existing) {
        notes.push(`${label}: already in the catalog, not added again`)
        if (company.founded !== existing.founded) warn(`${label}: founded ${company.founded} differs from the catalog (${existing.founded})`)
        continue
    }
    if (newCompanies.some((item) => item.id === company.id)) { error(`${label}: listed twice`); continue }
    if (typeof company.name !== "string" || !company.name) error(`${label}: name is missing`)
    if (!isInt(company.founded) || company.founded < 1700 || company.founded > thisYear) error(`${label}: founded must be a year`)
    if (!COUNTRIES.includes(company.country)) error(`${label}: country "${company.country}" has no flag yet (supported: ${COUNTRIES.join(", ")}). Add the flag and the country_${company.country} texts first`)
    if (typeof company.headquarters !== "string" || !company.headquarters) error(`${label}: headquarters is missing`)
    if (typeof company.website !== "string" || !/^https:\/\//.test(company.website)) error(`${label}: website must be an https:// URL`)
    for (const other of CAR_COMPANIES) if (other.name.toLowerCase() === String(company.name).toLowerCase()) warn(`${label}: same name as existing company "${other.id}"`)
    newCompanies.push(company)
}
const companyById = new Map([...knownCompanies, ...newCompanies.map((company) => [company.id, company])])

// --- cars -----------------------------------------------------------------------------------------------------------
const existingIds = new Set(CARS.map((car) => car.id))
const existingKeys = new Set(CARS.map((car) => `${car.company}|${car.name}|${car.year}`))
const seenIds = new Set()
const newCars = []
for (const car of carsIn) {
    const label = `car ${car.id ?? "?"}`
    const fail = (message) => error(`${label}: ${message}`)
    for (const key of Object.keys(car)) {
        if (IGNORED_KEYS.includes(key)) warn(`${label}: "${key}" is added by hand, ignored`)
        else if (!CAR_KEYS.includes(key)) warn(`${label}: field "${key}" is not used and was ignored`)
    }
    if (typeof car.id !== "string" || !/^[a-z0-9_]+$/.test(car.id)) { fail("id must be snake_case (a-z, 0-9, _)"); continue }
    if (existingIds.has(car.id) || seenIds.has(car.id)) { warn(`${label}: id already exists, skipped`); continue }
    seenIds.add(car.id)
    const startErrors = errors.length

    const company = companyById.get(car.company)
    if (!company) fail(`company "${car.company}" is not in the catalog or in this file`)
    if (typeof car.name !== "string" || !car.name) fail("name is missing")
    else if (company && !car.name.startsWith(`${company.name} `) && !car.name.startsWith(`${company.name.split(" ")[0]} `)) warn(`${label}: name "${car.name}" does not start with the brand "${company.name}"`)
    if (company && !car.id.startsWith(`${car.company}_`)) warn(`${label}: id does not start with "${car.company}_"`)
    if (typeof car.model !== "string" || !car.model) fail("model is missing")
    if (!isInt(car.year) || car.year < 1880 || car.year > thisYear + 1) fail("year must be a year")
    if (car.endYear !== undefined && (!isInt(car.endYear) || car.endYear < car.year)) fail("endYear must be a year not before year")
    if (!CAR_BODIES.includes(car.body)) fail(`body "${car.body}" is not one of: ${CAR_BODIES.join(", ")}`)
    const layout = car.engine?.layout
    if (!car.engine || !isInt(car.engine.cc) || car.engine.cc < 0) fail("engine.cc must be a whole number (0 for electric)")
    if (!CAR_ENGINE_LAYOUTS.includes(layout)) fail(`engine.layout "${layout}" is not one of: ${CAR_ENGINE_LAYOUTS.join(", ")}`)
    if (!isInt(car.hp) || car.hp <= 0) fail("hp must be a positive whole number")
    if (!CAR_FUELS.includes(car.fuel)) fail(`fuel "${car.fuel}" is not one of: ${CAR_FUELS.join(", ")}`)
    if (!CAR_DRIVETRAINS.includes(car.drivetrain)) fail(`drivetrain "${car.drivetrain}" is not one of: ${CAR_DRIVETRAINS.join(", ")}`)
    if (!CAR_TRANSMISSIONS.includes(car.transmission)) fail(`transmission "${car.transmission}" is not one of: ${CAR_TRANSMISSIONS.join(", ")}`)
    if (!isInt(car.seats) || car.seats < 1 || car.seats > 9) fail("seats must be 1 to 9")
    if (!CAR_SEGMENTS.includes(car.segment)) fail(`segment "${car.segment}" is not one of: ${CAR_SEGMENTS.join(", ")}`)
    const electric = car.fuel === "electric" || car.fuel === "hydrogen"
    if (car.engine && isInt(car.engine.cc) && (car.engine.cc === 0) !== electric) fail("engine.cc is 0 only for electric and hydrogen cars")
    if ((layout === "electric") !== (car.engine?.cc === 0)) fail('engine.layout is "electric" only when engine.cc is 0')
    if (electric && car.transmission !== "automatic") fail('electric cars have an "automatic" transmission')
    if (car.priceUsd !== undefined && (!isInt(car.priceUsd) || car.priceUsd <= 0)) fail("priceUsd must be a positive whole number")
    if (car.priceUsd !== undefined && isInt(car.year) && !hasInflationData(car.year)) warn(`${label}: no inflation data for ${car.year}, so no "price in today's dollars" is shown`)
    if (car.priceLocal !== undefined) {
        if (!car.priceLocal || !isInt(car.priceLocal.amount) || car.priceLocal.amount <= 0) fail("priceLocal.amount must be a positive whole number")
        if (!CAR_CURRENCIES.includes(car.priceLocal?.currency)) fail(`priceLocal.currency "${car.priceLocal?.currency}" is not supported (${CAR_CURRENCIES.join(", ")}). Add the currency_${car.priceLocal?.currency} texts first`)
    }
    if (car.tags !== undefined && (!Array.isArray(car.tags) || car.tags.some((tag) => !CAR_TAGS.includes(tag)))) fail(`tags must be from: ${CAR_TAGS.join(", ")}`)
    for (const key of ["torqueNm", "topSpeedKmh", "zeroTo100", "weightKg"]) if (car[key] !== undefined && !isPositive(car[key])) fail(`${key} must be a positive number`)
    if (car.source !== undefined && !/^https:\/\//.test(car.source)) fail("source must be an https:// URL")
    if (/\[|\]\(/.test(car.source ?? "")) fail("source still has Markdown in it")

    if (errors.length > startErrors) {
        if (skipBad) {
            const reasons = errors.splice(startErrors).map((message) => message.replace(`${label}: `, ""))
            warn(`${label}: SKIPPED (${reasons.join("; ")})`)
        }
        continue
    }
    if (existingKeys.has(`${car.company}|${car.name}|${car.year}`)) { warn(`${label}: "${car.name}" ${car.year} already exists under another id, skipped`); continue }
    // looks-wrong checks the script cannot settle, only point at
    if (car.hp > 1500) warn(`${label}: ${car.hp} hp is very high`)
    if (car.fuel !== "electric" && car.engine.cc > 0 && car.hp / car.engine.cc > 0.2 && car.fuel !== "hybrid" && car.fuel !== "plug_in_hybrid") warn(`${label}: ${car.hp} hp from ${car.engine.cc} cc is a lot`)
    if (car.priceUsd === undefined && car.priceLocal === undefined) notes.push(`${label}: no launch price`)
    if (!car.source) warn(`${label}: no source`)
    else if (/our-history|\/models?$/.test(car.source)) warn(`${label}: the source is a general page, not about this car`)
    newCars.push(car)
}

// the same price on many cars of one batch is usually a copy-paste
const byPrice = new Map()
for (const car of newCars) if (car.priceUsd !== undefined) byPrice.set(car.priceUsd, [...(byPrice.get(car.priceUsd) ?? []), car.id])
for (const [price, ids] of byPrice) if (ids.length >= 2) warn(`the same priceUsd $${price} on ${ids.length} cars: ${ids.join(", ")}`)

// --- report ---------------------------------------------------------------------------------------------------------
console.log(`File: ${file}`)
console.log(`New companies: ${newCompanies.map((company) => company.id).join(", ") || "none"}`)
console.log(`New cars: ${newCars.length} of ${carsIn.length}`)
if (Array.isArray(data.notes) && data.notes.length) console.log(`Researcher notes: ${data.notes.length} (read them in the file)`)
for (const note of notes) console.log(`  note    ${note}`)
for (const message of warnings) console.log(`  WARNING ${message}`)
for (const message of errors) console.log(`  ERROR   ${message}`)
if (errors.length) {
    console.log(`\n${errors.length} error(s): nothing was written. Fix the file (or ask the researcher) and run again.`)
    process.exit(1)
}
if (!write) {
    console.log("\nChecked. Nothing written (dry run). Add --write to add it to the catalog.")
    process.exit(0)
}

// --- write ----------------------------------------------------------------------------------------------------------
const q = (text) => JSON.stringify(text)
const companyLine = (company) =>
    `    { id: ${q(company.id)}, name: ${q(company.name)}, founded: ${company.founded}, country: ${q(company.country)}, headquarters: ${q(company.headquarters)}, website: ${q(company.website)} },\n`
const carBlock = (car) => {
    const lines = [
        `id: ${q(car.id)}`, `name: ${q(car.name)}`, `company: ${q(car.company)}`, `model: ${q(car.model)}`, `year: ${car.year}`,
        ...(car.endYear ? [`endYear: ${car.endYear}`] : []),
        `body: ${q(car.body)}`, `engine: { cc: ${car.engine.cc}, layout: ${q(car.engine.layout)} }`, `hp: ${car.hp}`, `fuel: ${q(car.fuel)}`,
        `drivetrain: ${q(car.drivetrain)}`, `transmission: ${q(car.transmission)}`, `seats: ${car.seats}`, `segment: ${q(car.segment)}`,
        ...(car.priceUsd ? [`priceUsd: ${car.priceUsd}`] : []),
        ...(car.priceLocal ? [`priceLocal: { amount: ${car.priceLocal.amount}, currency: ${q(car.priceLocal.currency)} }`] : []),
        ...(car.tags?.length ? [`tags: [${car.tags.map(q).join(", ")}]`] : []),
        ...["torqueNm", "topSpeedKmh", "zeroTo100", "weightKg"].filter((key) => car[key] !== undefined).map((key) => `${key}: ${car[key]}`),
        ...(car.source ? [`source: ${q(car.source)}`] : []),
    ]
    return `    {\n${lines.map((line) => `        ${line},\n`).join("")}    },\n`
}

if (newCompanies.length) {
    const constantsFile = path.join(CARS_DIR, "constants/index.ts")
    const source = readFileSync(constantsFile, "utf8")
    const marker = "] as const satisfies readonly { id: string; name: string; founded: number; country: string; headquarters: string; website: string }[]"
    if (!source.includes(marker)) { console.error("constants/index.ts: cannot find the end of CAR_COMPANIES"); process.exit(2) }
    writeFileSync(constantsFile, source.replace(marker, `${newCompanies.map(companyLine).join("")}${marker}`))
    for (const locale of LOCALES) {
        const localeFile = path.join(ROOT, `public/locales/${locale}/cars.json`)
        let text = readFileSync(localeFile, "utf8")
        const last = [...text.matchAll(/\n( *)"hq_[a-z0-9]+": "[^"]*",/g)].pop()
        if (!last) { console.error(`${localeFile}: no hq_ keys found`); process.exit(2) }
        const add = newCompanies.map((company) => `\n${last[1]}"hq_${company.id}": ${q(company.headquarters)},`).join("")
        text = text.slice(0, last.index + last[0].length) + add + text.slice(last.index + last[0].length)
        JSON.parse(text)
        writeFileSync(localeFile, text)
    }
}
if (newCars.length) {
    const carsFile = path.join(CARS_DIR, "lib/cars-data.ts")
    const source = readFileSync(carsFile, "utf8")
    // the cars are kept in several parts (CARS_1 ... CARS_n); new ones go at the end of the last part
    const end = source.indexOf("\n]\n\nexport const CARS: readonly Car[] = [...")
    if (end < 0) { console.error("cars-data.ts: cannot find the end of CARS"); process.exit(2) }
    writeFileSync(carsFile, `${source.slice(0, end + 1)}${newCars.map(carBlock).join("")}${source.slice(end + 1)}`)
}
console.log("\nWritten. Still to do by hand:")
if (newCompanies.length) {
    console.log(`  - translate hq_${newCompanies.map((company) => company.id).join(", hq_")} in the ar/es/fa/ru cars.json (English city was added everywhere)`)
    console.log("  - add a logo path to constants/company-icons.ts if Simple Icons has one (otherwise a generic car icon is shown)")
    console.log('  - add the brand to the "brands" list in tests/cars.test.mjs only if its car names do not start with the company name')
}
console.log("  - run: npx tsc --noEmit && npm run test:cars")
