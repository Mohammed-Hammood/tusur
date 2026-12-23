import { notFound } from "next/navigation";
import { isContentLanguage } from "@/components/shared/language-select/languages";

type Props = {
    children: React.ReactNode
    params: Promise<{ lang: string }>
}

/** Courses, lessons and review exist only for the languages of the site. */
export default async function LearnedLanguageLayout({ children, params }: Props) {
    const { lang } = await params;
    if (!isContentLanguage(lang)) notFound();
    return children;
}
