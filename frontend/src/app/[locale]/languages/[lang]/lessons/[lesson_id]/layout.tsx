import type { Metadata } from "next";
import { lessonMetadata } from "@/components/languages/server/page-metadata";

type Props = {
    children: React.ReactNode
    params: Promise<{ locale: string, lang: string, lesson_id: string }>
}

/** The lesson's own title, description and address (the page itself is a client component). */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale, lang, lesson_id } = await params;
    return lessonMetadata(locale, lang, lesson_id);
}

export default function LessonLayout({ children }: Props) {
    return children;
}
