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
| A global Zustand store (auth, settings, images, quotes...) | `src/shared/store/` |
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

* **Dates and times:** never format a date, a time or a duration in a component (no `Intl.DateTimeFormat`, `toLocaleString` or hand-made "mm:ss"). Use `@/shared/lib/datetime`: `formatDateTime` (lists: `"short"`), `formatDate`, `formatTimeOfDay`, `weekdayName`, `formatDayMonth`, `formatClock` (timers), `formatDurationUnits`, `formatSecondsDecimal`, `timeAgo`, and `localDateKey` for the day keys saved on the device. Add a missing format there, not in the mini-app.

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
* **Accent color:** selected items, highlighted icons and titles use the `highlight` token (`border-highlight`, `text-highlight`, `bg-highlight/10`...). Never write `var(--main-color)`, a hex value, `text-black` or `bg-white` in a component: text inside a card follows the card (`text-card-foreground` or `text-inherit`).
* **Logical CSS properties:** always use direction-agnostic Tailwind classes (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`) instead of `ml-*`, `mr-*`, `text-left`, `text-right`, so layouts adapt between RTL and LTR automatically.

#### 2.1 Side cards (settings, filters, history, titles...)

Every mini-app page that has secondary content puts it in cards in a side column next to the main content. This covers settings, filters, recent history, recent trackers, and the mini-app's title and description.

* **Placement follows reading direction.** The side column sits at the start of the page: on the left for left-to-right languages (English, Russian, Spanish...) and on the right for right-to-left languages (Arabic, Persian...). Do not write per-locale checks. Put the column first in the markup inside a flex or grid container and let `dir` flip it.
* **Width:** a side card is at most `420px` wide on desktop (`w-full lg:max-w-[420px]`). On mobile it is full width and sits above the main content.
* **Kinds of side cards.** Each card has one job, and a control goes in the card whose job it is:
  * **Control panel** - the buttons that act on the page or its items: add, edit, delete, import, export, analytics, mark all as read... Use the shared `ControlPanelCard` (`components/shared/side-card`). Put the main action (e.g. "Add") first, and a delete button last, in red. Never put these buttons in the filters, settings or title cards.
  * **Filters** - everything that chooses or orders what the list shows: search, sort / order, category, status, items per page, the removable chips of the active filters and "Reset". Its first line is the count of the listed items (e.g. "Trackers: 12", "Total: 40 · Unread: 3"). Counts never go in the title, control panel or summary cards.
  * **Settings** - how the page looks or behaves (font, colors, translator, units...).
  * **Recent / History** - what the visitor opened or did before (Recent trackers, Recently read, History of conversions...). A button that acts only on its own card (e.g. "Clear history") stays in that card.
  * **Title** - the mini-app's title and description; **Summary** - figures about the page that are not a count of the list (e.g. the progress bar, the total time).
* **Collapsible cards:** Search, Filters, Control panel, Recent and History, and Settings cards are collapsible (`CollapsibleSideCard`, or `ControlPanelCard`). They start expanded on desktop and collapsed on mobile. Title and summary cards, and a single "Continue where you left off" shortcut, are plain (`SideCard`) and not collapsible.
* **Order of the cards:** Title, Summary, Control panel, Filters (or Search), Settings, then Recent / History. Leave out the cards a page does not need.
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
* **Local persistence:** direct calls to `localStorage` or `sessionStorage` are prohibited.
  * **A mini-app's own data:** create its store with `createPersistedStore` (`src/shared/lib/persisted-store.ts`). It saves under its own key (`wot:[mini-app]`), with its own `version`, and a `repair()` that turns anything read back into valid data. The defaults, limits, types and `repair()` live in the mini-app (example: `components/currency-converter/store` and `lib/saved-data.ts`). Read the data in the store's `load()` after mount (`api.persist.rehydrate()`), so the server and the first render match.
  * **Data shared by a mini-app and shared code** (e.g. the quote likes of the quotes page and the random quote) gets its own persisted store in `src/shared/store/` (`wot:quote-likes`).
  * **Site-wide data** (settings, theme, user, visited pages, first visit) stays in the `Visitor` class. No mini-app saves its data there.

### 4. Localization (i18n)

* **File separation:** split translation files by mini-app name (`quran.json`, `books.json`).
* **Component scoping:** all text of a mini-app's components goes in that mini-app's JSON file (e.g. `QuoteCard` text is in `quotes.json`). Only text that is not inside a single mini-app (shared components, header, footer, generic buttons and errors) goes in `common.json`.
* **Key naming:** snake_case, all lowercase, no spaces. Allowed: `page_title`, `home_title`. Not allowed: `Page title`, `homeTitle`.
* **Key parity:** keep translation keys identical across all supported locales (`ar`, `fa`, `en`, `es`, `ru`) for every mini-app, so no locale has missing keys.

### 5. Sitemaps & Canonical Addresses

* **One folder for all sitemaps:** every sitemap lives in `src/app/sitemaps/[mini-app]/sitemap.ts` and is served at `/sitemaps/[mini-app]/sitemap.xml` (or `/sitemaps/[mini-app]/sitemap/[id].xml` when it is split with `generateSitemaps`). Never put a sitemap in `src/app/[locale]/` or in a new top-level folder of `src/app/`.
* **Every public mini-app gets one:** when a mini-app is added, its sitemap is added with it. A one-page tool (calculator, stopwatch...) returns `appSitemap(AppRoutes.<app>)` from `@/shared/lib/site-url`; a mini-app with pages of its own lists them (articles, hadith, Quran surahs, unit categories, currency pairs...).
* **What is never listed:**
  * pages that only redirect (`/currency-converter`, `/unit-converter`): list the pages they lead to;
  * private pages: drafts, bookmarks, a user's trackers, pages behind a login;
  * content the site must not promote: the movies app has no sitemap (its pages give torrent links to commercial films), the books sitemap leaves out the Internet Archive (spam and unlicensed copies), and the languages sitemap leaves out LingQ's courses (their texts are LingQ's);
  * the same content twice: articles read as language lessons are only in the articles sitemap.
* **Register it in `robots.txt`:** add every new sitemap address to the list in `src/app/robots.ts`, at the app's place in the order of the apps. Nothing else is needed: the proxy already skips the whole `sitemaps/` folder. Then submit the new address in Google Search Console.
* **Every mini-app sets its title, description and canonical:** its layout (or its page, when it has no layout) exports `generateMetadata` returning `appMetadata(locale, path)` from `@/shared/lib/app-metadata`. It reads the title and description from `apps.json` and sets the title as a template, so the app's own pages keep "… | World Of Technology". Never set a plain `title` string in a layout: it stops the root template from reaching the pages below it.
* **Every listed page sets its own canonical:** a page that is in a sitemap must return `alternates: pageAlternates(locale, path)` (`@/shared/lib/site-url`) from its `generateMetadata`. Otherwise it inherits the home page's canonical from the root layout, and Google treats it as a copy of the home page. The address in the sitemap must be exactly the canonical one (same case, `data-rate` and not `data_rate`, `USD-EUR` and not `usd-eur`), and a page that is a filter of another page (`/hadith?book=...`) cannot be listed: give it a route of its own first.
* **Build the entries with the shared helpers:** `sitemapEntry(path)` for a page that exists in every language (its address in the default language, with the other languages as alternates), and `articlePath(article)` for content written in one language (listed once, in its own language). Build every URL from `AppRoutes` and `SITE_URL`, never from a hand-written domain. An image sitemap (the `images` field, as `sitemaps/images` does) lists at most 1,000 images per page, and escapes the image addresses itself (`&` becomes `&amp;`): Next writes them into the XML as they are.
* **Limits and freshness:** at most 50,000 URLs per sitemap (split larger lists with `generateSitemaps`, as `sitemaps/hadith` does with 10,000 each). A sitemap that reads the API sets `export const revalidate = 86_400` and still returns its fixed pages when the API cannot be reached, so the build never fails. It reads the API in as few requests as possible: when listing the pages would take a request per item, add one backend endpoint that returns all the ids at once (as `/hadith/numbers` and `/languages/courses/sitemap` do). List only public pages: no drafts, bookmarks or pages behind a login.
* **Moving or renaming a sitemap changes its address:** remove the old address in Google Search Console and submit the new one.

*Why: one folder keeps `src/app` tidy as every mini-app has a sitemap, and a sitemap only helps when each listed page also says which address is its real one.*

### 6. Naming Conventions

* **Constants:** UPPER_SNAKE_CASE for all global constants (`ENDPOINTS`, `LOCALES`, `COLORS`).
* **Functions and hooks:** camelCase (`fetchMovies`, `useQuran`).
* **Components and types:** PascalCase. Files and folders: kebab-case.

### 7. Checklist: where does this new file go?

1. Is it used by only one mini-app? Put it in `components/[mini-app]/[folder]/`.
2. Used by two or more mini-apps, and it is React? `components/shared/[feature]/`.
3. Used by two or more mini-apps, and it is not React (type, lib, constant, store, api, route)? `src/shared/[folder]/`.
4. Does a server route need it? Import it by path, not through a barrel that loads UI.
5. Is it about to be imported from another mini-app? Move it to shared first.
6. Is it a new mini-app or a sitemap? `src/app/sitemaps/[mini-app]/sitemap.ts`, listed in `src/app/robots.ts` (see 5).
