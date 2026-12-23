import type { Metadata } from "next";
import { BookmarksView } from "@/components/quran";
import { pageAlternates } from "@/shared/lib/site-url";
import { AppRoutes } from "@/shared/routes";

/** Its own address in every language (or it inherits the home page's from the root layout). */
export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await props.params;
    return { alternates: pageAlternates(locale, AppRoutes.quran_bookmarks) };
}

export default function BookmarksPage() {
  return <BookmarksView />;
}
