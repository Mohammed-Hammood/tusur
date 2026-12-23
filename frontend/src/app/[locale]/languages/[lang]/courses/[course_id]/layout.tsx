import type { Metadata } from "next";
import { courseMetadata } from "@/components/languages/server/page-metadata";

type Props = {
    children: React.ReactNode
    params: Promise<{ locale: string, lang: string, course_id: string }>
}

/** The course's own title, description and address (the page itself is a client component). */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale, lang, course_id } = await params;
    return courseMetadata(locale, lang, course_id);
}

export default function CourseLayout({ children }: Props) {
    return children;
}
