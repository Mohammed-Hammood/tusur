/**
 * Tailwind classes of the Quran mini-app theme. They are scoped to the
 * `quran-app` wrapper (QuranShell / QuranPlayerFrame), so the main app's theme
 * (shadcn variables on :root) is untouched. Colours are HSL triplets, like the
 * main app, so `bg-primary/50` etc. work. Full class strings are used on
 * purpose: Tailwind only generates classes it can find as whole tokens.
 */
export const QURAN_THEME_CLASS = [
  "quran-app",
  "[--radius:0.75rem]",
  "[--background:60_33%_97%]",
  "[--foreground:160_20%_12%]",
  "[--card:0_0%_100%]",
  "[--card-foreground:160_20%_12%]",
  "[--popover:0_0%_100%]",
  "[--popover-foreground:160_20%_12%]",
  "[--primary:162_50%_30%]",
  "[--primary-foreground:150_40%_97%]",
  "[--secondary:150_25%_94%]",
  "[--secondary-foreground:162_40%_20%]",
  "[--muted:90_15%_94%]",
  "[--muted-foreground:160_8%_42%]",
  "[--accent:150_30%_90%]",
  "[--accent-foreground:162_40%_20%]",
  "[--destructive:0_72%_51%]",
  "[--destructive-foreground:0_0%_100%]",
  "[--border:100_12%_87%]",
  "[--input:100_12%_87%]",
  "[--ring:162_40%_42%]",
].join(" ");

/**
 * Central column. `--content-pct` comes from Settings; the column is never
 * narrower than 766px and never wider than the window.
 */
export const QURAN_CONTENT_COL_CLASS = "mx-auto w-full max-w-[min(100%,max(766px,var(--content-pct)))]";
