import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import { readdirSync } from "node:fs";

/**
 * Import rules from README "1. Architecture & Directory Structure".
 *
 *  - The root barrels "@/components" are forbidden: import from the barrel of the
 *    mini-app ("@/components/<mini-app>") or from shared ("@/components/shared", or one of its folders).
 *  - A mini-app never imports another mini-app.
 *  - Shared code never imports a mini-app.
 *
 * Set IMPORT_RULES_SEVERITY to "warn" while you are still cleaning up old code.
 */
const IMPORT_RULES_SEVERITY = "error";

// Every folder of components/ except "shared" is a mini-app (quran, books, progress-tracker...).
const MINI_APPS = readdirSync(new URL("./src/components", import.meta.url), { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== "shared")
  .map((d) => d.name);

const ROOT_BARREL_MESSAGE =
  'Do not import from the root barrel. Import from "@/components/<mini-app>" or from "@/components/shared" instead.';

// Exact module names (a path such as "@/components/shared" is not matched by these).
const FORBIDDEN_PATHS = [
  { name: "@/components", message: ROOT_BARREL_MESSAGE },
];

const miniAppBarrelPattern = (names, message) => ({
  regex: `^@/components/(${names.join("|")})(/|$)`,
  message,
});

// `paths` and `patterns` are not merged between config blocks (the last block wins), so every block repeats FORBIDDEN_PATHS.
const restrict = (extra = []) => [
  IMPORT_RULES_SEVERITY,
  { paths: FORBIDDEN_PATHS, patterns: extra },
];

export default defineConfig([
  ...nextCoreWebVitals,

  // Default: no root barrel anywhere.
  {
    files: ["src/**/*.{ts,tsx,js,jsx}"],
    rules: { "no-restricted-imports": restrict() },
  },

  // A mini-app must not import another mini-app (relative imports inside itself are fine).
//   ...MINI_APPS.map((app) => ({
//     files: [`src/components/${app}/**/*.{ts,tsx}`],
//     rules: {
//       "no-restricted-imports": restrict([
//         miniAppBarrelPattern(
//           MINI_APPS.filter((name) => name !== app),
//           `"${app}" must not import another mini-app. Move the shared code to "@/components/shared" or "@/shared".`,
//         ),
//       ]),
//     },
//   })),

  // Shared code must never import a mini-app.
  {
    files: ["src/components/shared/**/*.{ts,tsx}", "src/shared/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": restrict([
        miniAppBarrelPattern(MINI_APPS, "Shared code must not import a mini-app."),
      ]),
    },
  },

  globalIgnores([".next/**", "node_modules/**", "public/**", "next-env.d.ts"]),
]);
