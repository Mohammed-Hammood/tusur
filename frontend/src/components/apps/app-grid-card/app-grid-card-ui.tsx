"use client";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { LayoutGrid, Share2 } from "lucide-react";
import { useAppsTranslation } from "@/components/apps/hooks";
import { FavoritesToggler } from "@/components/shared/favorite-toggler";
import {
    Button,
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/shared/shadcn-ui";
import { TApp } from "@/shared/types";

type TFn = ReturnType<typeof useTranslation>["t"];

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

/** Translates a category from apps.json ("category_games"), falling back to a capitalized name. */
const categoryLabel = (t: TFn, category: string): string =>
    t(`category_${category}`, { defaultValue: capitalize(category) }) as string;

export type AppGridCardProps = {
    app: TApp;
    onShare: (app: TApp) => void;
};

export function AppGridCard({ app, onShare }: AppGridCardProps) {
    const { t, appTitle, appDescription } = useAppsTranslation();
    const title = appTitle(app);

    return (
        <Card className="group flex h-full flex-col overflow-hidden bg-card text-card-foreground transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
            <Link
                href={app.path}
                aria-label={title}
                className="relative block aspect-video overflow-hidden border-b focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
                {app.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={app.image}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground">
                        <LayoutGrid className="h-10 w-10" />
                    </div>
                )}
            </Link>

            <CardHeader className="space-y-2 p-4 pb-2">
                <CardTitle className="line-clamp-2 text-lg leading-snug">
                    <Link href={app.path} className="hover:text-primary hover:underline underline-offset-4">
                        {title}
                    </Link>
                </CardTitle>
                <div className="flex flex-wrap gap-1.5">
                    {app.category.slice(0, 2).map((category) => (
                        <span
                            key={category}
                            className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
                        >
                            {categoryLabel(t, category)}
                        </span>
                    ))}
                </div>
            </CardHeader>

            <CardContent className="flex-1 px-4 pb-2">
                <CardDescription className="line-clamp-3 text-sm text-muted-foreground">{appDescription(app)}</CardDescription>
            </CardContent>

            <CardFooter className="flex items-center justify-between gap-2 p-4 pt-2">
                <Button asChild size="sm">
                    <Link href={app.path}>{t("open")}</Link>
                </Button>
                <div className="flex items-center gap-1">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9"
                        onClick={() => onShare(app)}
                        title={t("share")}
                        aria-label={t("share")}
                    >
                        <Share2 className="h-4 w-4" />
                    </Button>
                    <FavoritesToggler
                        type={"App"}
                        slug={app.path}
                        objectId={app.id}
                        image={app.image}
                        title={title}
                    />
                </div>
            </CardFooter>
        </Card>
    );
}
