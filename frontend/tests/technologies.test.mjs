// Unit tests of the Technologies catalogue: the data (ids, years, links, countries), its relations, fields,
// versions and learning links, the filters and their address, and the parity of its translations.
// Run: npm run test:technologies
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import {
    DEFAULT_TECHNOLOGIES_FILTERS, TECHNOLOGY_PAGE_SIZES, REPOSITORY_PLATFORM_NAMES, TECHNOLOGY_CATEGORIES, TECHNOLOGY_ERAS, TECHNOLOGY_SOURCES,
} from "../src/components/technologies/constants/index.ts"
import { TECHNOLOGY_ALIASES } from "../src/components/technologies/lib/aliases.ts"
import { LICENSE_FAMILIES, licenseFamiliesOf } from "../src/components/technologies/lib/licenses.ts"
import { statsSourcesOf } from "../src/components/technologies/lib/repo-stats.ts"
import { categoriesOf } from "../src/components/technologies/lib/categories.ts"
import { FIELD_IDS, FIELDS } from "../src/components/technologies/lib/fields.ts"
import { filterTechnologies, isOpenSource } from "../src/components/technologies/lib/filter-technologies.ts"
import { filtersToSearch, parseFiltersFromSearch, parsePageFromSearch } from "../src/components/technologies/lib/filters-url.ts"
import { paginate } from "../src/components/technologies/lib/paginate.ts"
import { getLearningLinks, LEARNABLE_IDS } from "../src/components/technologies/lib/learning.ts"
import { isStageDone, LEARNING_MAPS, MAPPED_FIELD_IDS, mapProgress } from "../src/components/technologies/lib/learning-maps.ts"
import { repairLearningProgress } from "../src/components/technologies/lib/learning-progress.ts"
import { formatAverage, ratingsById, starFills } from "../src/components/technologies/lib/ratings.ts"
import { buildMapExport, mapPrintHtml, serializeMap } from "../src/components/technologies/lib/export-map.ts"
import { effectivePicks, fitsPicks, picksFromSearch, picksToSearch, repairLearningPaths, stageView } from "../src/components/technologies/lib/learning-paths.ts"
import { WORKS_WITH } from "../src/components/technologies/lib/works-with.ts"
import { ALTERNATIVE_GROUPS, BUILT_WITH, getRelations, RUNS_ON } from "../src/components/technologies/lib/relations.ts"
import { repairTechnologiesFilters } from "../src/components/technologies/lib/saved-filters.ts"
import { TECHNOLOGIES } from "../src/components/technologies/lib/technologies-data.ts"
import { getVersions, VERSIONED_IDS } from "../src/components/technologies/lib/versions.ts"

const LOCALES = ["en", "ar", "fa", "es", "ru"]
const messages = Object.fromEntries(LOCALES.map((locale) => [
    locale,
    JSON.parse(readFileSync(new URL(`../public/locales/${locale}/technologies.json`, import.meta.url), "utf8")),
]))
const ids = TECHNOLOGIES.map((technology) => technology.id)
const idSet = new Set(ids)

const HOSTS = {
    github: /^https:\/\/github\.com\/[\w.-]+(\/[\w.-]+)?$/,
    gitlab: /^https:\/\/(gitlab\.com|gitlab\.haskell\.org)\/[\w./-]+$/,
    codeberg: /^https:\/\/codeberg\.org\/[\w.-]+\/[\w.-]+$/,
    npm: /^https:\/\/www\.npmjs\.com\/package\/(@[\w.-]+\/)?[\w.-]+$/,
    pypi: /^https:\/\/pypi\.org\/project\/[\w.-]+\/$/,
    crates: /^https:\/\/crates\.io\/crates\/[\w-]+$/,
    rubygems: /^https:\/\/rubygems\.org\/gems\/[\w.-]+$/,
    packagist: /^https:\/\/packagist\.org\/packages\/[\w.-]+\/[\w.-]+$/,
    nuget: /^https:\/\/www\.nuget\.org\/packages\/[\w.-]+$/,
    hex: /^https:\/\/hex\.pm\/packages\/[\w-]+$/,
}

const filtered = (filters) =>
    filterTechnologies(TECHNOLOGIES, { ...DEFAULT_TECHNOLOGIES_FILTERS, ...filters }, (technology) => technology.name).map((technology) => technology.id)

test("data: unique snake_case ids and unique names", () => {
    assert.equal(idSet.size, ids.length)
    for (const id of ids) assert.match(id, /^[a-z][a-z0-9]*(_[a-z0-9]+)*$/)
    const names = TECHNOLOGIES.map((technology) => technology.name.toLowerCase())
    assert.equal(new Set(names).size, names.length)
})

test("data: known categories, plausible years, https websites, an era for each", () => {
    const year = new Date().getFullYear()
    for (const technology of TECHNOLOGIES) {
        assert.ok(TECHNOLOGY_CATEGORIES.includes(technology.category), technology.id)
        assert.ok(technology.year >= (technology.category === "company" ? 1800 : 1950) && technology.year <= year, technology.id)
        assert.match(technology.website, /^https:\/\/[^\s]+$/, technology.id)
        assert.ok(TECHNOLOGY_ERAS.some((era) => technology.year >= (era.min ?? -Infinity) && technology.year <= (era.max ?? Infinity)), technology.id)
        const categories = categoriesOf(technology)
        assert.equal(new Set(categories).size, categories.length, technology.id)
        if (["company", "hosting", "ai", "os"].includes(technology.category)) assert.ok(technology.country, technology.id)
        if (technology.license !== undefined) assert.notEqual(technology.license.trim(), "", technology.id)
    }
})

test("data: a status that is not active, and an end year only with one, after the first release", () => {
    const year = new Date().getFullYear()
    for (const technology of TECHNOLOGIES) {
        if (technology.status !== undefined) assert.ok(["maintenance", "deprecated", "discontinued"].includes(technology.status), technology.id)
        if (technology.endYear !== undefined) {
            assert.ok(technology.status, technology.id)
            assert.ok(technology.endYear >= technology.year && technology.endYear <= year, technology.id)
        }
    }
    const ended = filtered({ statuses: ["discontinued"] })
    assert.ok(ended.length > 0 && ended.every((id) => TECHNOLOGIES.find((item) => item.id === id).status === "discontinued"))
    assert.ok(filtered({ statuses: ["active"] }).includes("react"))
})

test("data: well-formed, unique repository links on platforms that have a filter", () => {
    for (const technology of TECHNOLOGIES) {
        const urls = (technology.repositories ?? []).map((repository) => repository.url)
        assert.equal(new Set(urls).size, urls.length, technology.id)
        for (const repository of technology.repositories ?? []) {
            assert.ok(REPOSITORY_PLATFORM_NAMES[repository.platform], technology.id)
            assert.ok(TECHNOLOGY_SOURCES.includes(repository.platform), technology.id)
            assert.match(repository.url, HOSTS[repository.platform], `${technology.id}: ${repository.url}`)
        }
    }
})

test("aliases, fields, relations, learning links and versions only name existing technologies", () => {
    for (const id of Object.keys(TECHNOLOGY_ALIASES)) assert.ok(idSet.has(id), id)
    for (const field of FIELD_IDS) {
        const list = FIELDS[field]
        assert.equal(new Set(list).size, list.length, field)
        for (const id of list) assert.ok(idSet.has(id), `${field}: ${id}`)
    }
    for (const [from, targets] of [...Object.entries(BUILT_WITH), ...Object.entries(RUNS_ON)]) {
        assert.ok(idSet.has(from), from)
        for (const to of targets) {
            assert.ok(idSet.has(to), `${from} -> ${to}`)
            assert.notEqual(to, from)
        }
    }
    for (const group of ALTERNATIVE_GROUPS) {
        assert.ok(group.length > 1 && new Set(group).size === group.length, group.join())
        for (const id of group) assert.ok(idSet.has(id), `alternatives: ${id}`)
    }
    assert.equal(new Set(LEARNABLE_IDS).size, LEARNABLE_IDS.length)
    for (const id of LEARNABLE_IDS) {
        assert.ok(idSet.has(id), id)
        assert.ok(getLearningLinks(id).length > 0, id)
    }
    for (const id of VERSIONED_IDS) assert.ok(idSet.has(id), id)
})

test("relations work out the reverse direction", () => {
    assert.ok(getRelations("python").find((group) => group.key === "used_to_build")?.ids.includes("django"))
    const alternatives = getRelations("github").find((group) => group.key === "alternatives")?.ids ?? []
    assert.ok(alternatives.includes("gitlab") && !alternatives.includes("github"))
    assert.deepEqual(getRelations("pnpm").find((group) => group.key === "alternatives")?.ids, ["npm", "yarn", "bun", "bower"])
    assert.deepEqual(getRelations("babel").find((group) => group.key === "alternatives")?.ids, ["swc", "esbuild"])
    const headless = getRelations("headless_ui").find((group) => group.key === "alternatives")?.ids ?? []
    assert.ok(headless.includes("mui") && headless.includes("vuetify") && !headless.includes("headless_ui"))
    assert.ok(!(getRelations("vuetify").find((group) => group.key === "alternatives")?.ids ?? []).includes("mui"))
    const esbuild = getRelations("esbuild").find((group) => group.key === "alternatives")?.ids ?? []
    assert.ok(esbuild.includes("vite") && esbuild.includes("babel") && esbuild.includes("swc") && !esbuild.includes("esbuild"))
})

test("versions: newest first, plausible years, none for an unknown technology", () => {
    for (const id of VERSIONED_IDS) {
        const years = getVersions(id).map((item) => item.year)
        assert.deepEqual(years, [...years].sort((a, b) => b - a), id)
        for (const year of years) assert.ok(year >= 1950 && year <= new Date().getFullYear(), id)
    }
    assert.deepEqual(getVersions("unknown"), [])
})

test("licenses: families of SPDX expressions, and the license filter", () => {
    assert.deepEqual(licenseFamiliesOf("MIT OR Apache-2.0"), ["mit", "apache"])
    assert.deepEqual(licenseFamiliesOf("Apache-2.0 WITH LLVM-exception"), ["apache"])
    assert.deepEqual(licenseFamiliesOf("LGPL-2.1-or-later"), ["lgpl"])
    assert.deepEqual(licenseFamiliesOf("AGPL-3.0-only OR SSPL-1.0 OR Elastic-2.0"), ["agpl", "source_available"])
    assert.deepEqual(licenseFamiliesOf("0BSD"), ["bsd"])
    assert.deepEqual(licenseFamiliesOf("Vim"), ["other"])
    assert.deepEqual(licenseFamiliesOf(undefined), [])
    for (const family of LICENSE_FAMILIES) assert.ok(filtered({ licenses: [family] }).length > 0, family)
    const apache = filtered({ licenses: ["apache"] })
    assert.ok(apache.includes("kubernetes") && apache.includes("uv") && !apache.includes("react"))
})

test("repository stats: sources with public APIs, organizations and PyPI left out", () => {
    const byId = (id) => TECHNOLOGIES.find((technology) => technology.id === id)
    assert.deepEqual(statsSourcesOf(byId("go")).map((source) => source.api), ["https://api.github.com/repos/golang/go"])
    assert.deepEqual(statsSourcesOf(byId("zig")).map((source) => source.platform), ["codeberg"])
    assert.ok(statsSourcesOf(byId("haskell")).some((source) => source.api === "https://gitlab.haskell.org/api/v4/projects/ghc%2Fghc"))
    const pulumi = statsSourcesOf(byId("pulumi"))
    assert.ok(pulumi.some((source) => source.api === "https://api.npmjs.org/downloads/point/last-week/@pulumi/pulumi"))
    assert.ok(!pulumi.some((source) => source.platform === "pypi"))
    assert.equal(statsSourcesOf(byId("stripe")).filter((source) => source.platform === "github").length, 0)
    assert.deepEqual(statsSourcesOf(byId("serde")).map((source) => source.platform), ["github", "crates"])
    const github = statsSourcesOf(byId("go"))[0].read({ stargazers_count: 5, forks_count: 2, pushed_at: "2026-01-01T00:00:00Z", archived: false })
    assert.deepEqual(github, { stars: 5, forks: 2, openIssues: undefined, watchers: undefined, lastActivity: "2026-01-01T00:00:00Z", archived: false })
})

test("open source: only open-source licenses count", () => {
    const open = TECHNOLOGIES.filter(isOpenSource).map((technology) => technology.id)
    assert.ok(open.includes("redis"))
    for (const id of ["mongodb", "aws", "terraform"]) assert.ok(!open.includes(id), id)
})

test("filters in the address: nothing for the defaults, every filter round-trips, unknown values dropped", () => {
    assert.equal(filtersToSearch(DEFAULT_TECHNOLOGIES_FILTERS), "")
    assert.equal(parseFiltersFromSearch(""), null)
    assert.equal(parseFiltersFromSearch("?utm_source=x"), null)
    const filters = {
        search: "go lang", fields: ["ios"], categories: ["language", "company"], eras: ["2010_2019"],
        sources: ["github", "pypi"], sort: "year_desc", openSource: true, countries: ["ru"],
        platforms: ["linux"], pricing: ["free"], typing: ["static"], execution: ["vm"], statuses: ["discontinued"], licenses: ["gpl"], pageSize: 30,
    }
    assert.deepEqual(parseFiltersFromSearch(filtersToSearch(filters)), filters)
    assert.equal(parseFiltersFromSearch("?limit=7")?.pageSize, DEFAULT_TECHNOLOGIES_FILTERS.pageSize) // not one of the choices
    // the page: only past the first, and a wrong one is the first
    assert.equal(filtersToSearch(DEFAULT_TECHNOLOGIES_FILTERS, 1), "")
    assert.equal(filtersToSearch(DEFAULT_TECHNOLOGIES_FILTERS, 3), "?page=3")
    assert.equal(parsePageFromSearch("?page=3"), 3)
    for (const bad of ["", "?page=0", "?page=-2", "?page=1.5", "?page=x"]) assert.equal(parsePageFromSearch(bad), 1, bad)
    assert.deepEqual(parseFiltersFromSearch("?category=language,nope&source=npm,svn&sort=bad&era=x"), {
        ...DEFAULT_TECHNOLOGIES_FILTERS, categories: ["language"], sources: ["npm"],
    })
    assert.equal(parseFiltersFromSearch(`?q=${"a".repeat(500)}`)?.search.length, 100)
})

test("filterTechnologies: everything by default, country, search words, platform, category + platform", () => {
    assert.equal(filtered({}).length, TECHNOLOGIES.length)
    const russianHosting = filtered({ countries: ["ru"], categories: ["hosting"] })
    assert.ok(russianHosting.includes("yandex_cloud") && !russianHosting.includes("aws"))
    assert.deepEqual(filtered({ search: "css tailwind" }), ["tailwindcss"])
    const pypi = filtered({ sources: ["pypi"] })
    assert.ok(pypi.includes("fastapi") && !pypi.includes("go"))
    assert.deepEqual(filtered({ sources: ["codeberg"] }).sort(), ["forgejo", "zig"])
    const aiOnNpm = filtered({ categories: ["ai"], sources: ["npm"] })
    assert.ok(aiOnNpm.includes("claude") && !aiOnNpm.includes("pytorch"))
})

test("saved filters: broken data is repaired to valid filters", () => {
    assert.deepEqual(repairTechnologiesFilters(null), DEFAULT_TECHNOLOGIES_FILTERS)
    assert.deepEqual(repairTechnologiesFilters("x"), DEFAULT_TECHNOLOGIES_FILTERS)
    const repaired = repairTechnologiesFilters({ categories: ["language", 5, "nope"], sort: "bad", openSource: "yes", search: 3 })
    assert.deepEqual(repaired.categories, ["language"])
    assert.equal(repaired.sort, DEFAULT_TECHNOLOGIES_FILTERS.sort)
    assert.equal(repaired.openSource, false)
    assert.equal(repaired.search, "")
    assert.equal(repaired.pageSize, DEFAULT_TECHNOLOGIES_FILTERS.pageSize)
    assert.equal(repairTechnologiesFilters({ pageSize: 50 }).pageSize, 50)
})

test("paginate: pages of the chosen size, a page out of range shows the nearest one", () => {
    const items = Array.from({ length: 23 }, (_, index) => index)
    assert.deepEqual(paginate(items, 1, 10), { items: items.slice(0, 10), page: 1, totalPages: 3 })
    assert.deepEqual(paginate(items, 3, 10).items, [20, 21, 22])
    assert.equal(paginate(items, 9, 10).page, 3)
    assert.equal(paginate(items, 0, 10).page, 1)
    assert.deepEqual(paginate([], 1, 10), { items: [], page: 1, totalPages: 1 })
    assert.deepEqual(TECHNOLOGY_PAGE_SIZES, [5, 10, 30, 50, 100])
    assert.equal(DEFAULT_TECHNOLOGIES_FILTERS.pageSize, 10)
})

test("translations: same keys in every language, every technology and category translated, none extra", () => {
    const reference = Object.keys(messages.en).sort()
    for (const locale of LOCALES) assert.deepEqual(Object.keys(messages[locale]).sort(), reference, locale)
    for (const locale of LOCALES) {
        for (const technology of TECHNOLOGIES) {
            for (const key of [`tech_${technology.id}_what`, `tech_${technology.id}_used_for`]) assert.ok(messages[locale][key]?.trim(), `${locale}: ${key}`)
        }
        for (const category of TECHNOLOGY_CATEGORIES) assert.ok(messages[locale][`category_${category}`], `${locale}: ${category}`)
    }
    for (const key of Object.keys(messages.en)) {
        const match = key.match(/^tech_(.+)_(what|used_for)$/)
        if (match) assert.ok(idSet.has(match[1]), key)
    }
})

test("learning maps: real fields, known technologies, unique steps, every step translated", () => {
    assert.ok(MAPPED_FIELD_IDS.length > 0)
    for (const field of MAPPED_FIELD_IDS) {
        assert.ok(FIELD_IDS.includes(field), field)
        const stages = LEARNING_MAPS[field]
        assert.equal(new Set(stages.map((stage) => stage.id)).size, stages.length, field)
        for (const stage of stages) {
            assert.ok(["all", "one", "optional"].includes(stage.kind), stage.id)
            assert.ok(stage.items.length > 0 && new Set(stage.items).size === stage.items.length, stage.id)
            if (stage.kind === "one") assert.ok(stage.items.length > 1, `${stage.id}: "pick one" needs a choice`)
            for (const id of stage.items) assert.ok(idSet.has(id), `${field}/${stage.id}: ${id}`)
            for (const id of stage.alternatives ?? []) {
                assert.ok(idSet.has(id), `${field}/${stage.id}: ${id}`)
                assert.ok(!stage.items.includes(id), `${field}/${stage.id}: ${id} is an item and an alternative`)
            }
            for (const locale of LOCALES) {
                for (const part of ["title", "text"]) assert.ok(messages[locale][`map_${field}_${stage.id}_${part}`]?.trim(), `${locale}: ${field}/${stage.id} ${part}`)
            }
        }
    }
    // no translated step that is not on its map
    for (const field of MAPPED_FIELD_IDS) {
        const prefix = `map_${field}_`
        for (const key of Object.keys(messages.en).filter((name) => name.startsWith(prefix) && /_(title|text)$/.test(name))) {
            const stageId = key.slice(prefix.length).replace(/_(title|text)$/, "")
            assert.ok(LEARNING_MAPS[field].some((stage) => stage.id === stageId), key)
        }
    }
})

test("learning maps: steps done and progress, optional steps not counted", () => {
    const all = { id: "a", kind: "all", items: ["html", "css"] }
    const one = { id: "b", kind: "one", items: ["react", "vue"] }
    const optional = { id: "c", kind: "optional", items: ["figma"] }
    const learned = new Set(["html", "vue", "figma"])
    assert.equal(isStageDone(all, learned), false)
    assert.equal(isStageDone(all, new Set(["html", "css"])), true)
    assert.equal(isStageDone(one, learned), true)
    assert.deepEqual(mapProgress([all, one, optional], learned), { done: 1, total: 2 })
    assert.deepEqual(mapProgress([all, one, optional], new Set()), { done: 0, total: 2 })
})

test("learning progress: broken data is repaired to known technologies, once each", () => {
    assert.deepEqual(repairLearningProgress(null), { learned: [] })
    assert.deepEqual(repairLearningProgress({ learned: "html" }), { learned: [] })
    assert.deepEqual(repairLearningProgress({ learned: ["html", 3, "nope", "html", "css"] }), { learned: ["html", "css"] })
})

test("ratings: averages keyed by id, rounded to one decimal, drawn as full and half stars", () => {
    assert.deepEqual(ratingsById([{ technology: "react", average: 4.25, count: 4 }]), { react: { technology: "react", average: 4.25, count: 4 } })
    assert.equal(formatAverage(4.25, "en"), "4.3")
    assert.equal(formatAverage(null, "en"), "")
    assert.deepEqual(starFills(3.5), [1, 1, 1, 0.5, 0])
    assert.deepEqual(starFills(4.8), [1, 1, 1, 1, 1])
    assert.deepEqual(starFills(null), [0, 0, 0, 0, 0])
    assert.deepEqual(starFills(9), [1, 1, 1, 1, 1])
})

test("map export: steps with ticks, a Markdown checklist, safe CSV and escaped printable HTML", () => {
    const t = (key, values = {}) => `${key}${Object.keys(values).length ? JSON.stringify(values) : ""}`
    const stages = [{ id: "a", kind: "all", items: ["html", "css"], alternatives: ["sass"] }, { id: "b", kind: "optional", items: ["react"] }]
    const data = buildMapExport({ field: "frontend", stages, learned: new Set(["html", "css"]), t, mapUrl: "https://x/map", itemUrl: (id) => `https://x/${id}`, now: new Date(0) })
    assert.deepEqual(data.progress, { done: 1, total: 1 })
    assert.equal(data.steps[0].done, true)
    assert.deepEqual(data.steps[0].also_good_to_know.map((item) => item.id), ["sass"])
    const md = serializeMap(data, "md", t)
    assert.match(md, /- \[x\] \[HTML\]\(https:\/\/x\/html\)/)
    assert.match(md, /- \[ \] \[React\]/)
    assert.equal(JSON.parse(serializeMap(data, "json", t)).steps.length, 2)
    const csv = serializeMap(data, "csv", t).split("\r\n")
    assert.equal(csv.length, 6) // header, html, css, sass, react, final newline
    const html = mapPrintHtml({ ...data, title: "<script>x</script>" }, t, "ar", "rtl")
    assert.ok(html.includes('dir="rtl"') && !html.includes("<script>x"))
})

test("interactive maps: known ids, earlier pick-one dependencies, and every choice leaves options in the steps after it", () => {
    for (const [id, list] of Object.entries(WORKS_WITH)) {
        assert.ok(idSet.has(id), id)
        for (const other of list) assert.ok(idSet.has(other) || other === "javascript", `${id}: ${other}`)
    }
    for (const field of MAPPED_FIELD_IDS) {
        const stages = LEARNING_MAPS[field]
        stages.forEach((stage, index) => {
            for (const dependency of stage.dependsOn ?? []) {
                const parent = stages.findIndex((item) => item.id === dependency)
                assert.ok(parent >= 0 && parent < index, `${field}/${stage.id} depends on an earlier step: ${dependency}`)
                assert.equal(stages[parent].kind, "one", `${field}/${dependency} is a "pick one" step`)
                // every option of the parent leaves something to learn in this step
                for (const pick of stages[parent].items) {
                    const view = stageView(stage, stages, { [dependency]: pick })
                    assert.ok(view.items.length > 0, `${field}/${stage.id} has nothing for ${pick}`)
                }
            }
        })
    }
})

test("interactive maps: choices narrow later steps, wrong choices are dropped, and the address round-trips", () => {
    const stages = LEARNING_MAPS.backend
    const framework = stages.find((stage) => stage.id === "framework")
    assert.ok(fitsPicks("django", framework, stages, { language: "python" }))
    assert.ok(!fitsPicks("django", framework, stages, { language: "go" }))
    assert.ok(fitsPicks("django", framework, stages, {}))
    assert.ok(fitsPicks("spring_boot", framework, stages, { language: "kotlin" }))
    const view = stageView(framework, stages, { language: "python" })
    assert.deepEqual(view.items, ["django", "fastapi", "flask"])
    assert.ok(view.hidden.includes("express") && !view.hidden.includes("django"))
    // a step's own choice narrows its extras: Node.js goes with TypeScript, DRF with Django
    const language = stages.find((stage) => stage.id === "language")
    assert.ok(!stageView(language, stages, { language: "go" }).alternatives.includes("nodejs"))
    assert.ok(stageView(language, stages, { language: "typescript" }).alternatives.includes("nodejs"))
    assert.ok(!stageView(framework, stages, { language: "python", framework: "fastapi" }).alternatives.includes("drf"))
    assert.ok(stageView(framework, stages, { language: "python", framework: "django" }).alternatives.includes("drf"))
    // Django no longer fits once the language is Go; a step that is not "pick one" keeps no choice
    assert.deepEqual(effectivePicks(stages, { language: "go", framework: "django", dev_tools: "vscode" }), { language: "go" })
    assert.deepEqual(effectivePicks(stages, { language: "python", framework: "django", orm: "sqlalchemy" }), { language: "python", framework: "django", orm: "sqlalchemy" })
    const search = picksToSearch(stages, { framework: "django", language: "python" })
    assert.equal(search, "?language=python&framework=django")
    assert.deepEqual(picksFromSearch(stages, `${search}&orm=prisma&junk=1`), { language: "python", framework: "django" })
    assert.deepEqual(repairLearningPaths({ picks: { backend: { language: "python", framework: 3, orm: "nope" }, x: "y" } }), { picks: { backend: { language: "python" } } })
    assert.deepEqual(repairLearningPaths(null), { picks: {} })
})

test("map export: the chosen path and only the fitting options", () => {
    const t = (key) => key
    const data = buildMapExport({ field: "backend", stages: LEARNING_MAPS.backend, learned: new Set(), t, mapUrl: "u", itemUrl: (id) => id, picks: { language: "go", framework: "gin" } })
    assert.deepEqual(data.path.map((entry) => entry.id), ["go", "gin"])
    const step = (id) => data.steps.find((item) => item.id === id)
    assert.deepEqual(step("framework").items.map((item) => item.id), ["gin"])
    assert.deepEqual(step("orm").items.map((item) => item.id), ["gorm"])
    assert.ok(step("deploy").items.length > 1)
    assert.match(serializeMap(data, "md", t), /Go → Gin/)
})

test("interactive maps: Frontend choices narrow kits, state and routers, and progress only asks for what fits", () => {
    const stages = LEARNING_MAPS.frontend
    const step = (id) => stages.find((stage) => stage.id === id)
    const kits = (picks) => stageView(step("component_kits"), stages, picks).items
    assert.deepEqual(kits({ framework: "vue", styling: "tailwindcss" }), ["headless_ui", "daisyui", "vuetify", "primevue", "element_plus"])
    assert.ok(!kits({ framework: "react", styling: "bootstrap" }).includes("shadcn_ui"))
    assert.ok(kits({ framework: "react", styling: "tailwindcss" }).includes("shadcn_ui"))
    assert.deepEqual(kits({ framework: "angular" }), ["daisyui", "angular_material", "ng_zorro"])
    assert.deepEqual(stageView(step("routing"), stages, { framework: "svelte" }).items, ["sveltekit", "astro"])
    assert.ok(stageView(step("state"), stages, { framework: "vue" }).items.includes("pinia"))
    assert.ok(!stageView(step("state"), stages, { framework: "vue" }).items.includes("zustand"))
    // "learn all": with Angular chosen, the data step asks for TanStack Query and Zod only
    const learned = new Set(["tanstack_query", "zod"])
    const dataStep = step("data_state")
    assert.ok(isStageDone(dataStep, learned, stageView(dataStep, stages, { framework: "angular" }).items))
    // with htmx, TanStack Query does not fit: Zod alone finishes the step
    assert.ok(isStageDone(dataStep, new Set(["zod"]), stageView(dataStep, stages, { framework: "htmx" }).items))
    assert.ok(!isStageDone(dataStep, new Set(["zod"]), stageView(dataStep, stages, {}).items))
    assert.ok(mapProgress(stages, new Set(["zod"]), { framework: "htmx" }).done > mapProgress(stages, new Set(["zod"])).done)
})

test("interactive maps: the deep-learning framework narrows its add-ons on the Machine learning map", () => {
    const stages = LEARNING_MAPS.machine_learning
    const step = (id) => stages.find((stage) => stage.id === id)
    assert.deepEqual(stageView(step("deep_learning"), stages, { deep_learning: "pytorch" }).alternatives, ["keras", "pytorch_lightning", "fastai"])
    assert.deepEqual(stageView(step("deep_learning"), stages, { deep_learning: "tensorflow" }).alternatives, ["keras"])
    assert.deepEqual(stageView(step("pretrained"), stages, { deep_learning: "jax" }).items, ["huggingface"])
    assert.ok(!stageView(step("deploying"), stages, { deep_learning: "tensorflow" }).alternatives.includes("vllm"))
    assert.ok(stageView(step("deploying"), stages, { deep_learning: "pytorch" }).alternatives.includes("vllm"))
})

test("interactive maps: on DevOps, the Git host narrows CI/CD and the cloud narrows IaC and managed Kubernetes", () => {
    const stages = LEARNING_MAPS.devops
    const step = (id) => stages.find((stage) => stage.id === id)
    assert.deepEqual(stageView(step("ci_cd"), stages, { git_platform: "gitlab" }).items, ["gitlab_ci", "circleci", "jenkins"])
    assert.deepEqual(stageView(step("ci_cd"), stages, { git_platform: "gitea" }).items, ["jenkins"])
    assert.deepEqual(stageView(step("iac"), stages, { cloud: "azure" }).items, ["terraform", "opentofu", "pulumi", "bicep"])
    assert.deepEqual(stageView(step("iac"), stages, { cloud: "hetzner" }).items, ["terraform", "opentofu", "pulumi"])
    assert.deepEqual(stageView(step("kubernetes"), stages, { cloud: "gcp" }).alternatives, ["kustomize", "minikube", "k3s", "gke"])
})

test("interactive maps: on Cybersecurity, the systems narrow scripting, hardening and monitoring, and the cloud its security tools", () => {
    const stages = LEARNING_MAPS.cybersecurity
    const step = (id) => stages.find((stage) => stage.id === id)
    assert.deepEqual(stageView(step("scripting"), stages, { systems: "windows" }).items, ["powershell", "python"])
    assert.deepEqual(stageView(step("hardening"), stages, { systems: "linux" }).items, ["nftables", "fail2ban"])
    assert.deepEqual(stageView(step("endpoint_monitoring"), stages, { systems: "windows" }).items, ["osquery", "sysmon"])
    assert.deepEqual(stageView(step("cloud_security"), stages, { cloud: "gcp" }).items, ["prowler", "google_scc"])
})

test("interactive maps: on Mobile, the language picks the UI frameworks and the framework narrows platforms, state and tools", () => {
    const stages = LEARNING_MAPS.mobile
    const step = (id) => stages.find((stage) => stage.id === id)
    assert.deepEqual(stageView(step("ui_framework"), stages, { language: "kotlin" }).items, ["jetpack_compose", "compose_multiplatform"])
    assert.deepEqual(stageView(step("platforms"), stages, { language: "swift" }).items, ["ios"])
    assert.deepEqual(stageView(step("platforms"), stages, { language: "kotlin", ui_framework: "jetpack_compose" }).items, ["android"])
    assert.deepEqual(stageView(step("platforms"), stages, { language: "kotlin", ui_framework: "compose_multiplatform" }).items, ["android", "ios"])
    assert.deepEqual(stageView(step("architecture"), stages, { ui_framework: "flutter" }).items, ["riverpod", "bloc"])
    assert.deepEqual(stageView(step("networking"), stages, { language: "kotlin", ui_framework: "compose_multiplatform" }).items, ["ktor"])
    assert.deepEqual(stageView(step("ci_cd"), stages, { language: "typescript", ui_framework: "react_native" }).items, ["github_actions", "codemagic", "bitrise", "eas", "xcode_cloud"])
    assert.deepEqual(stageView(step("ci_cd"), stages, { language: "kotlin", ui_framework: "jetpack_compose" }).items, ["github_actions", "codemagic", "bitrise"])
})

test("interactive maps: on Game development, the engine picks the language and narrows audio, shaders and multiplayer", () => {
    const stages = LEARNING_MAPS.gamedev
    const step = (id) => stages.find((stage) => stage.id === id)
    assert.deepEqual(stageView(step("language"), stages, { engine: "godot" }).items, ["csharp", "gdscript"])
    assert.deepEqual(stageView(step("language"), stages, { engine: "unreal_engine" }), { items: ["cpp"], alternatives: ["blueprints"], hidden: ["csharp", "gdscript", "gml", "lua", "typescript", "rust", "python", "javascript"] })
    assert.deepEqual(stageView(step("dev_tools"), stages, { language: "gdscript" }).items, ["vscode"])
    assert.deepEqual(stageView(step("dev_tools"), stages, { language: "cpp" }).items, ["visual_studio", "rider", "vscode"])
    assert.deepEqual(stageView(step("multiplayer"), stages, { engine: "unity" }).items, ["netcode_for_gameobjects", "mirror", "photon", "nakama", "colyseus", "websocket"])
    assert.deepEqual(stageView(step("multiplayer"), stages, { engine: "pygame" }).items, ["websocket"])
    assert.deepEqual(stageView(step("graphics"), stages, { engine: "phaser" }).items, ["glsl", "vulkan", "opengl", "directx", "webgl"])
    // the languages' engine lists do not narrow the Backend map
    assert.deepEqual(stageView(LEARNING_MAPS.backend[0], LEARNING_MAPS.backend, {}).items, LEARNING_MAPS.backend[0].items)
})

test("interactive maps: on QA, the language narrows unit, UI, API, BDD and coverage tools", () => {
    const stages = LEARNING_MAPS.qa
    const step = (id) => stages.find((stage) => stage.id === id)
    assert.deepEqual(stageView(step("unit_tests"), stages, { language: "java" }).items, ["junit", "testng"])
    assert.deepEqual(stageView(step("web_ui"), stages, { language: "python" }).items, ["playwright", "selenium"])
    assert.deepEqual(stageView(step("web_ui"), stages, { language: "typescript" }).items, ["playwright", "selenium", "cypress", "webdriverio"])
    assert.deepEqual(stageView(step("api_automation"), stages, { language: "csharp" }).items, ["restsharp"])
    assert.deepEqual(stageView(step("bdd"), stages, { language: "python" }).items, ["gherkin", "behave", "robot_framework"])
    assert.deepEqual(stageView(step("reports"), stages, { language: "python" }).alternatives, ["coverage_py"])
    assert.deepEqual(stageView(step("api_manual"), stages, { api_manual: "bruno" }).alternatives, [])
})

test("interactive maps: on Embedded, the board picks languages, SDKs, the OS and radios", () => {
    const stages = LEARNING_MAPS.embedded
    const step = (id) => stages.find((stage) => stage.id === id)
    assert.deepEqual(stageView(step("language"), stages, { board: "arduino" }).items, ["cpp"])
    assert.deepEqual(stageView(step("language"), stages, { board: "raspberry_pi" }).items, ["c", "cpp", "rust", "python"])
    assert.deepEqual(stageView(step("dev_tools"), stages, { board: "stm32", language: "c" }).items, ["arduino_ide", "platformio", "stm32cubeide", "vscode"])
    assert.deepEqual(stageView(step("dev_tools"), stages, { board: "raspberry_pi_pico", language: "micropython" }).items, ["thonny", "vscode"])
    assert.deepEqual(stageView(step("rtos"), stages, { board: "raspberry_pi" }).items, ["linux"])
    assert.deepEqual(stageView(step("connectivity"), stages, { board: "nrf52" }).items, ["bluetooth", "lora", "zigbee"])
    // the boards in the language lists leave the Game development and QA maps as they were
    assert.deepEqual(stageView(LEARNING_MAPS.gamedev[1], LEARNING_MAPS.gamedev, { engine: "unreal_engine" }).items, ["cpp"])
})

test("interactive maps: on Networking, the vendor narrows labs and automation, the cloud its virtual network", () => {
    const stages = LEARNING_MAPS.networking
    const step = (id) => stages.find((stage) => stage.id === id)
    assert.deepEqual(stageView(step("lab"), stages, { vendor: "cisco_ios" }).items, ["packet_tracer", "gns3", "eve_ng", "containerlab"])
    assert.deepEqual(stageView(step("lab"), stages, { vendor: "huawei_vrp" }).items, ["gns3", "eve_ng"])
    assert.deepEqual(stageView(step("lab"), stages, { vendor: "routeros" }).alternatives, ["winbox"])
    assert.deepEqual(stageView(step("automation"), stages, { vendor: "routeros" }).alternatives, ["nornir", "scapy", "netbox"])
    assert.deepEqual(stageView(step("cloud_networking"), stages, { cloud: "azure" }).items, ["azure_vnet"])
})
