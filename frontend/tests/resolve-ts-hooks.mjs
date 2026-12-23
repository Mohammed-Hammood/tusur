import { existsSync, statSync } from "node:fs"
import { fileURLToPath, pathToFileURL } from "node:url"

const SRC = new URL("../src/", import.meta.url)
const CANDIDATES = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]

const isFile = (path) => existsSync(path) && statSync(path).isFile()

export async function resolve(specifier, context, next) {
    let base = null
    if (specifier.startsWith("@/")) base = new URL(specifier.slice(2), SRC)
    else if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) base = new URL(specifier, context.parentURL)
    if (base) {
        const path = fileURLToPath(base)
        for (const ending of CANDIDATES) {
            if (isFile(path + ending)) return next(pathToFileURL(path + ending).href, context)
        }
    }
    return next(specifier, context)
}
