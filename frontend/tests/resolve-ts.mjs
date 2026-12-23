// Lets `node --test` import the app's TypeScript the way Next does: "@/..." -> src/..., and
// extensionless relative imports -> file.ts / file.tsx / folder/index.ts.
// Use: node --import ./tests/resolve-ts.mjs --test tests/x.test.mjs
import { register } from "node:module"

register(new URL("./resolve-ts-hooks.mjs", import.meta.url))
