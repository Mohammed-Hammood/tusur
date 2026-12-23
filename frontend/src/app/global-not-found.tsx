import type { Metadata } from "next"
import "@/styles/globals.css"
import { NotFoundCard } from "./_global-not-found/not-found-card"

/**
 * Every address no route matches (/config.js, /.env, /wp-login.php, /ar/nope...): Next answers it with this page and a
 * real 404 status, before any layout runs (`experimental.globalNotFound` in next.config.js). It is the only way to a
 * 404 here: the [locale] layout streams its providers inside a <Suspense>, which fixes the status at 200 before a
 * page's notFound() can change it (a catch-all page under [locale] would answer 200 + noindex).
 * The old `[locale]/[404]` folder caught every one-segment address and answered 200 with the home page's canonical.
 */
export const metadata: Metadata = {
    title: "404 | World Of Technology",
    robots: { index: false, follow: false },
}

export default function GlobalNotFound() {
    return (
        <html lang="en" dir="ltr" className="dark" suppressHydrationWarning>
            <body className="min-h-screen bg-background text-foreground">
                <NotFoundCard />
            </body>
        </html>
    )
}
