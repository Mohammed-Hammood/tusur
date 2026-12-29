"use client";
import { useTranslation } from 'react-i18next';
import { Card, CardContent } from "@/components/shared/shadcn-ui";

export default function NotFound() {
    const { t } = useTranslation("common");

    return (
        <main className="flex h-full items-center justify-center p-2.5">
            <Card className="w-full max-w-[var(--cardsMaxWidth)] bg-card text-card-foreground">
                <CardContent className="flex min-h-[140px] items-center justify-center p-6 text-center">
                    <h1 className="text-[length:var(--fontSize22)] text-[var(--main-color)]">{t("not_found_title")}</h1>
                </CardContent>
            </Card>
        </main>
    )
}
