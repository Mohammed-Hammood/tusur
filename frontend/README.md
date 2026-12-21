This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).
 
## Getting Started
 
First, run the development server:
 
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```
 
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
 
You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.
 
This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.
 
## Learn More
 
To learn more about Next.js, take a look at the following resources:
 
- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!
 
## Deploy on Vercel
 
The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.
 
Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

## Development Guidelines

### 1. Architecture & Directory Structure

**The one rule: code lives with its owner.** Code used by a single mini-app lives inside that mini-app. Code used by two or more mini-apps moves to shared: React code to `components/shared/`, everything else to `src/shared/`.

*Why: a mini-app can be understood, changed, lazy-loaded or deleted as one folder, and nothing outside it can depend on its internals.*

#### 1.1 Layers and dependency direction

```
src/shared/            non-React, app-wide code   (types, lib, constants, store, api, routes, i18n, config)
      ^
components/shared/     shared React code          (UI, layout, shared hooks, shared modals)
      ^
components/[mini-app]/ one domain each            (quran, progress-tracker, movies, books, ...)
```

* A layer imports only from the layers below it, never from the ones above.
* `src/shared` never imports React UI (`components/*`).
* `components/shared` never imports a mini-app.
* A mini-app never imports another mini-app. If two mini-apps need the same code, move it to shared.
* A mini-app imports from the shared barrels and from its own files (relative imports inside the mini-app).

*Why: one direction of dependencies means no cycles, and a server route or an API handler can use `src/shared` without loading UI code (Radix, icons, i18n hooks).*

#### 1.2 Mini-app folders

Everything that belongs to one mini-app lives in `components/[mini-app]/` (e.g. `components/progress-tracker/`). Use these folder names:

| Folder | What goes there |
|---|---|
| `[feature]/` (e.g. `tracker-card/`, `filters/`, `settings/`, `history/`) | UI components, grouped by feature. Files end with `-ui.tsx` or are named after the component. |
| `modals/` | Typed modals opened by this mini-app (see 1.5). |
| `hooks/` | All custom hooks (`use*.ts`). |
| `queries/` | TanStack Query hooks and their fetchers (`[mini-app]-api.ts`). |
| `actions/` | Mutations (login, update profile, send feedback...). |
| `store/` | Zustand stores used only by this mini-app. |
| `lib/` | Pure helpers, algorithms, parsers, static data (no React). |
| `constants/` | Constants used only by this mini-app. |
| `types/` | Types used only by this mini-app. |
| `index.ts` | The public barrel of the mini-app (see 1.4). |

Create a folder only when it has content. Do not leave empty folders.

*Why: the same folder names in every mini-app mean you always know where to look and where to put new code.*

#### 1.3 Shared code: where does it go?

If code is used by two or more mini-apps, or by shared code, it is shared:

| It is... | It goes to |
|---|---|
| A React component, shared modal, layout piece or shadcn primitive | `components/shared/[feature]/` |
| A hook that renders or uses React UI/context | `components/shared/hooks/` |
| A pure helper or algorithm (no React): `cn`, `datetime`, `cookies`, `Visitor` | `src/shared/lib/` |
| A constant (endpoints, locales, colors, visitor defaults) | `src/shared/constants/` |
| A type used by several mini-apps, the store or `Visitor` | `src/shared/types/` |
| A global Zustand store (auth, settings, images...) | `src/shared/store/` |
| The HTTP layer (`request()`, `ApiError`, query contexts) | `src/shared/api/` |
| Route paths and navigation helpers | `src/shared/routes/` |
| i18n setup and config | `src/shared/i18n/`, `src/shared/config/` |

*Why: `components/` means React components. Types, routes and constants are not components, and keeping them out of `components/shared` stops server code and stores from importing the UI layer.*

When a mini-app's code starts being used by a second mini-app, move it to shared first, then import it from there. Do not import one mini-app from another.

**Notifications and messages are mini-apps, not shared code.** Their stores, types and hooks live in `components/notifications/` and `components/messages/`. Shared code (e.g. the sidebar badges) must not import them directly. Expose what the shell needs through a small shared contract (a prop, a callback, or a tiny store in `src/shared/store/`) that the mini-app fills in.

#### 1.4 Barrels

* **Shared barrels** (one per folder: `@/components/shared`, `@/components/shared/shadcn-ui`, `@/shared/lib`, `@/shared/constants`, `@/shared/store`, `@/shared/types`...) expose only shared code. They must not re-export any mini-app.
* **Mini-app barrels** (`@/components/[mini-app]`) are the public entry of a mini-app and export what pages, layouts and other code need.
* **Never import from a root barrel**: not `@/components`, and avoid one `@/shared` barrel that re-exports every folder. Import from the specific folder (e.g. `@/shared/lib`, `@/shared/api/request`). ESLint (`no-restricted-imports` in `eslint.config.mjs`) enforces the component rules.
* Inside a mini-app, use relative imports (`../lib`, `../store`), not its own barrel.
* Do not export `store/` or `lib/` from the mini-app barrel. Import them by path (`@/components/books/lib`) from `app/` routes and API routes, so they do not load UI code. Export `constants/` from the barrel only when a route in `app/` needs it.
* Allowed: `import { PathBar } from "@/components/shared";`
* Allowed: `import { Button } from "@/components/shared/shadcn-ui";`
* Allowed: `import { SurahReader } from "@/components/quran";`
* Not allowed: `import { PathBar } from "@/components";`

*Why: Zustand stores and `persist()` run when the module loads and cannot be tree-shaken. One big barrel puts every store, every data file and every mini-app into pages that need only one constant.*

#### 1.5 Modals

A modal lives with the feature that opens it.

* A modal used by one mini-app goes in `components/[mini-app]/modals/` (e.g. `components/progress-tracker/modals/add-edit-tracker-modal.tsx`) and is exported from that mini-app's barrel. A modal with several files gets its own folder.
* `ModalShell` (`components/shared/modal-shell`) is the shared shell for typed modals (dialog, animation, theme: `'light' | 'dark' | 'blurred'`, expand, size). Only modals used by two or more mini-apps (SocialShare, Colors, Search, Pagination, ImageSelector, Login/Auth) stay in `components/shared/modals/`.
* `ModalShell` is not exported from the shared barrel (it would put Radix Dialog in every page). Import it by path inside the `next/dynamic` of the wrapper.
* Each mini-app exports ready-made, typed modal components that wrap `ModalShell`, e.g. `<AddEditTrackerModal open onClose tracker={tracker} />`. The modal sets its own title, size and theme; the call site passes only typed props.
* Do not open modals by string name (no central `FormsNames` enum or registry) and do not pass untyped props (`any`).
* Load a modal lazily (`next/dynamic` or `React.lazy`) inside its wrapper so a page downloads its code only when it is opened.
* **Action buttons start at the start.** The buttons of a modal's form (Save, Confirm, Delete, Reset, Clear, Cancel, a custom action such as "Ready themes") sit at the *start* of their row: the opposite side from the header's theme and close buttons, which are at the end. Use a `flex flex-wrap gap-2` row with no `justify-end`, `justify-center` or `justify-between`, and a single button gets `self-start`. Put the main action first, then the secondary ones, then Cancel. A button that fills the whole width (`w-full`) is fine. `dir` flips the row for Arabic and Persian, so never write per-locale checks.

*Why: typed props catch mistakes at compile time, and lazy loading keeps modal code out of the first page load. Buttons in one fixed place are found without searching, and they never sit under the close button, so nobody closes a modal by mistake.*

#### 1.6 Hooks, constants, types and stores

* **Hooks:** put all custom hooks (`use*.ts`) in a `hooks/` folder, in the mini-app or in `components/shared/hooks/`. A pure helper with no React belongs in `lib/`, not in `hooks/`.
* **Constants:** one mini-app: `components/[mini-app]/constants/` (e.g. `DefaultMoviesFilters`). Two or more mini-apps, or used by shared code, the store or `Visitor`: `src/shared/constants/`. API routes import a mini-app's constants by path (`@/components/books/constants`) so they do not load UI code.
* **Types:** same rule. One mini-app: `components/[mini-app]/types/`. Shared: `src/shared/types/`. A shared type must not depend on a mini-app type.
* **Stores:** same rule. One mini-app: `components/[mini-app]/store/`. Used by two or more mini-apps or by the shell (auth, settings...): `src/shared/store/`. Never rename a persisted key (e.g. `"quran-settings"`) when moving a store, or users lose their saved data.
* **Lib:** same rule. One mini-app: `components/[mini-app]/lib/`. Shared: `src/shared/lib/` (`cn`, `datetime`, `cookies`, `Visitor`, `calculator-engine`...).

*Why: one rule for every kind of code is easier to remember than five different ones.*

#### 1.7 Server/Client boundary

* Pages and layouts (server components) import only from a mini-app barrel or from small, specific shared folders (e.g. `@/components/shared/path-bar` rather than the whole `@/components/shared`).
* Every component file that uses hooks, `react-i18next`, Zustand, TanStack Query, Radix portals or browser APIs must start with `"use client"`, even when it is only imported by other client components.
* Fetchers and actions are plain functions: no `"use client"`, so a layout can reuse the same fetcher for the server prefetch (`HydrationBoundary`).
* Keep heavy, route-specific data (e.g. the quran-json files) out of shared barrels; register it from the mini-app's own route files.

*Why: a missing `"use client"` or a heavy barrel breaks the build or bloats the server bundle.*

### 2. Styling & Layout

* **Allowed tools:** Tailwind CSS and shadcn/ui exclusively for styling and UI primitives.
* **Prohibited:** Sass/SCSS, Styled-Components, Emotion or any other CSS-in-JS library.
* **Directionality (RTL/LTR):** Arabic (`ar`) and Persian (`fa`) use right-to-left (`dir="rtl"`, `text-align: right`). English (`en`), Spanish (`es`) and Russian (`ru`) use left-to-right (`dir="ltr"`, `text-align: left`).
* **Logical CSS properties:** always use direction-agnostic Tailwind classes (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`) instead of `ml-*`, `mr-*`, `text-left`, `text-right`, so layouts adapt between RTL and LTR automatically.

#### 2.1 Side cards (settings, filters, history, titles...)

Every mini-app page that has secondary content puts it in cards in a side column next to the main content. This covers settings, filters, recent history, recent trackers, and the mini-app's title and description.

* **Placement follows reading direction.** The side column sits at the start of the page: on the left for left-to-right languages (English, Russian, Spanish...) and on the right for right-to-left languages (Arabic, Persian...). Do not write per-locale checks. Put the column first in the markup inside a flex or grid container and let `dir` flip it.
* **Width:** a side card is at most `420px` wide on desktop (`w-full lg:max-w-[420px]`). On mobile it is full width and sits above the main content.
* **Collapsible cards:** settings, filters and history cards have a header button that expands or hides their content. They start expanded on desktop and collapsed on mobile. Title and description cards are plain and not collapsible.
* **One shared component:** build the collapsible card once in `components/shared/` (on top of the shadcn `Collapsible`) and reuse it in every mini-app. Do not rebuild it per mini-app. The button needs a translated `aria-label` and `aria-expanded`.
* **Background:** a card takes its background from the global settings theme through the `bg-card` token (and `text-card-foreground`, `border-border`). Never hardcode a color, a hex value or a per-card `bg-*` class, and do not set `dark:` variants by hand. Changing the theme in settings then restyles every card at once.
* **Same look everywhere:** all side cards share the same width, spacing and header style, so switching between mini-apps feels the same.

*Why: the same place and behaviour on every page means people learn the layout once, and mobile users see the main content first instead of scrolling past long filter lists.*

### 3. State Management, Data & Storage

* **Global client state:** Zustand exclusively. Stores follow rule 1.6. Redux and other state libraries are not allowed.
* **Server state and caching:** TanStack Query (react-query) for all data fetching and caching.
* **API layer:** data-fetching code lives with the mini-app that uses it (there is no `src/server`).
  * Fetchers (GET, used as a `queryFn`) go in `components/[mini-app]/queries/[mini-app]-api.ts` next to the query hook, e.g. `fetchMovies` in `components/movies/queries/movies-api.ts`. Use the shared `request()` helper from `@/shared/api/request`: it parses the JSON, adds the token and throws an `ApiError` (status + body) when the response is not ok. Do not write `fetch` + `res.json()` + `if (!ok) throw` by hand.
  * Mutations go in `components/[mini-app]/actions/`. Code used by two or more mini-apps goes in `components/shared/[feature]/`.
  * Import fetchers and actions in layouts from the mini-app barrel (`@/components/movies`).
  * Type the `queryFn` argument with `QueryCtx` / `AuthQueryCtx` from `@/shared/api/request` (never `{ meta: any, queryKey: string[], signal: any }`). Function names are camelCase (`fetchMovies`, `loginUser`).
* **Local persistence:** use the `Visitor` class for all local storage operations. Extend it with dedicated methods as needed (`Visitor.set()`, `Visitor.get()`). Direct calls to `localStorage` or `sessionStorage` are prohibited.

### 4. Localization (i18n)

* **File separation:** split translation files by mini-app name (`quran.json`, `books.json`).
* **Component scoping:** all text of a mini-app's components goes in that mini-app's JSON file (e.g. `ArticleCard` text is in `articles.json`). Only text that is not inside a single mini-app (shared components, header, footer, generic buttons and errors) goes in `common.json`.
* **Key naming:** snake_case, all lowercase, no spaces. Allowed: `page_title`, `home_title`. Not allowed: `Page title`, `homeTitle`.
* **Key parity:** keep translation keys identical across all supported locales (`ar`, `fa`, `en`, `es`, `ru`) for every mini-app, so no locale has missing keys.

### 5. Naming Conventions

* **Constants:** UPPER_SNAKE_CASE for all global constants (`ENDPOINTS`, `LOCALES`, `COLORS`).
* **Functions and hooks:** camelCase (`fetchMovies`, `useQuran`).
* **Components and types:** PascalCase. Files and folders: kebab-case.

### 6. Checklist: where does this new file go?

1. Is it used by only one mini-app? Put it in `components/[mini-app]/[folder]/`.
2. Used by two or more mini-apps, and it is React? `components/shared/[feature]/`.
3. Used by two or more mini-apps, and it is not React (type, lib, constant, store, api, route)? `src/shared/[folder]/`.
4. Does a server route need it? Import it by path, not through a barrel that loads UI.
5. Is it about to be imported from another mini-app? Move it to shared first.
