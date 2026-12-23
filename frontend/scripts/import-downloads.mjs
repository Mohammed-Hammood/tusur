// Imports every car-data JSON file in a folder (default: ~/Downloads) into the Cars catalog, one after the other,
// using scripts/import-cars.mjs for each file (same checks, same output).
//
//   npm run import:downloads                      # check every file, write nothing (dry run)
//   npm run import:downloads -- --write           # check and add them; imported files move to imports/done/
//   npm run import:downloads -- --dir ~/Desktop   # another folder
//   npm run import:downloads -- --write --keep    # add them, leave the files where they are
//
//   npm run import:downloads -- --write --skip-bad-cars   # leave out cars with errors (listed as SKIPPED), import the rest
//
// A file is taken only if it is JSON with a `company`, `companies` or `cars` key, so other downloads are ignored.
// Files go in the order they were saved. A file with errors is left untouched and the next one is tried.
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, copyFileSync, rmSync, statSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = path.resolve(fileURLToPath(import.meta.url), "../..")
const args = process.argv.slice(2)
const write = args.includes("--write")
const keep = args.includes("--keep")
const skipBad = args.includes("--skip-bad-cars")
const dirFlag = args.indexOf("--dir")
const expand = (value) => (value.startsWith("~") ? path.join(os.homedir(), value.slice(1)) : path.resolve(value))
const dir = dirFlag >= 0 && args[dirFlag + 1] ? expand(args[dirFlag + 1]) : path.join(os.homedir(), "Downloads")
const doneDir = path.join(ROOT, "imports/done")

if (!existsSync(dir)) {
    console.error(`Folder not found: ${dir}`)
    process.exit(2)
}

const isCarData = (file) => {
    try {
        const data = JSON.parse(readFileSync(file, "utf8"))
        return !!data && typeof data === "object" && ("company" in data || "companies" in data || "cars" in data)
    } catch {
        return false
    }
}

const files = readdirSync(dir)
    .filter((name) => name.toLowerCase().endsWith(".json"))
    .map((name) => path.join(dir, name))
    .filter((file) => statSync(file).isFile() && isCarData(file))
    .sort((a, b) => statSync(a).mtimeMs - statSync(b).mtimeMs)

if (!files.length) {
    console.log(`No car-data JSON files found in ${dir}`)
    process.exit(0)
}
console.log(`${files.length} file(s) in ${dir}${write ? "" : "  (dry run: add --write to import)"}\n`)

const failed = []
const imported = []
for (const file of files) {
    console.log(`=== ${path.basename(file)} ${"=".repeat(Math.max(3, 60 - path.basename(file).length))}`)
    const result = spawnSync(
        process.execPath,
        ["--no-warnings", "--import", "./tests/resolve-ts.mjs", "scripts/import-cars.mjs", file, ...(write ? ["--write"] : []), ...(skipBad ? ["--skip-bad-cars"] : [])],
        { cwd: ROOT, encoding: "utf8" },
    )
    const output = `${result.stdout ?? ""}${result.stderr ?? ""}`
        .split("\n")
        .filter((line) => !/Reparsing|MODULE_TYPELESS|To eliminate|trace-warnings|^\s*$/.test(line))
        .join("\n")
    console.log(output)
    if (result.status !== 0) failed.push(path.basename(file))
    else imported.push(file)
    console.log()
}

if (write && !keep && imported.length) {
    mkdirSync(doneDir, { recursive: true })
    for (const file of imported) {
        const target = path.join(doneDir, path.basename(file))
        try {
            renameSync(file, target)
        } catch {
            // another drive: copy, then remove
            copyFileSync(file, target)
            rmSync(file)
        }
    }
}

console.log(`${imported.length} ok, ${failed.length} with errors${failed.length ? `: ${failed.join(", ")}` : ""}`)
if (write && imported.length) console.log(`Moved to ${path.relative(ROOT, doneDir)}${keep ? " (skipped: --keep)" : ""}. Now translate the new hq_ texts, add logos, and run: npx tsc --noEmit && npm run test:cars`)
process.exit(failed.length ? 1 : 0)
