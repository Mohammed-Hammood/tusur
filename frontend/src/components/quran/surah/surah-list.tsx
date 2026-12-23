"use client";

import { AppRoutes } from "@/shared/routes";
import { juzSpanOfSurah, surahPartInJuz, TOTAL_JUZ, surahSearchText, surahName, baseLanguageFor } from "../lib";
import { useMemo, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSurahs, useSurahName } from "@/components/quran/hooks";
import { useSavedData } from "@/components/shared/hooks";
import {
    Label,
    Badge,
    Button,
    Card,
    Input,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Skeleton,
} from "@/components/shared/shadcn-ui";
import { ErrorState, QuranLink as Link } from "../shared";
import { useQuranSettingsStore } from "../store";

type Place = "all" | "Meccan" | "Medinan";
const PLACES: Place[] = ["all", "Meccan", "Medinan"];
const ALL_JUZ = "all";

export function SurahList() {
    const { t } = useTranslation();
    const names = useSurahName();
    const hydrated = useSavedData(useQuranSettingsStore);
    const language = baseLanguageFor(useQuranSettingsStore((s) => s.translations));
    const { data, isLoading, isError, error, refetch, isFetching } =
        useSurahs(language);

    const [text, setText] = useState("");
    const [juz, setJuz] = useState<string>(ALL_JUZ);
    const [place, setPlace] = useState<Place>("all");

    const juzNumber = juz === ALL_JUZ ? null : Number(juz);
    const hasFilters = text.trim() !== "" || juzNumber !== null || place !== "all";

    const filtered = useMemo(() => {
        if (!data) return [];
        const q = text.trim().toLowerCase();
        return data
            .filter((s) => {
                if (place !== "all" && s.revelationType !== place) return false;
                if (juzNumber !== null && !surahPartInJuz(s.number, juzNumber))
                    return false;
                if (!q) return true;
                return (
                    String(s.number) === q ||
                    names.name(s.number).toLowerCase().includes(q) ||
                    names.meaning(s.number).toLowerCase().includes(q) ||
                    surahSearchText(s.number).includes(q)
                );
            })
            .map((s) => ({
                s,
                // Which ayahs of the surah lie in the chosen juz (shown on the card).
                part: juzNumber !== null ? surahPartInJuz(s.number, juzNumber) : null,
                span: juzSpanOfSurah(s.number),
            }));
    }, [data, text, juzNumber, place, names]);

    const reset = () => {
        setText("");
        setJuz(ALL_JUZ);
        setPlace("all");
    };

    const placeLabel = (p: Place) =>
        p === "all" ? t("list.all") : p === "Meccan" ? t("list.meccan") : t("list.medinan");

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-3 rounded-xl border bg-card p-3 text-card-foreground shadow-xs sm:p-4">
                <div className="relative">
                    <Search className="pointer-events-none absolute inset-s-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder={t("list.filter_placeholder")}
                        aria-label={t("list.filter_aria")}
                        className="h-11 rounded-lg ps-10"
                    />
                </div>

                <div className={`grid gap-3 sm:items-end ${hasFilters ? "sm:grid-cols-[1fr_1fr_auto]" : "sm:grid-cols-2"}`}>
                    <div className="flex min-w-0 flex-col gap-1.5">
                        <Label htmlFor="juz-filter" className="text-xs font-medium text-muted-foreground">
                            {t("list.juz")}
                        </Label>
                        <Select value={juz} onValueChange={setJuz}>
                            <SelectTrigger id="juz-filter" className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="z-1100 max-h-72">
                                <SelectItem value={ALL_JUZ}>{t("list.all_juz")}</SelectItem>
                                {Array.from({ length: TOTAL_JUZ }, (_, i) => i + 1).map((n) => (
                                    <SelectItem key={n} value={String(n)}>
                                        {t("list.juz_option", { n })}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex min-w-0 flex-col gap-1.5">
                        <Label htmlFor="place-filter" className="text-xs font-medium text-muted-foreground">
                            {t("list.revelation")}
                        </Label>
                        <Select value={place} onValueChange={(v) => setPlace(v as Place)}>
                            <SelectTrigger id="place-filter" className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="z-1100">
                                {PLACES.map((p) => (
                                    <SelectItem key={p} value={p}>
                                        {placeLabel(p)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {hasFilters && (
                        <Button variant="ghost" size="sm" onClick={reset} className="self-start bg-transparent text-inherit sm:self-auto">
                            <RotateCcw /> {t("list.reset")}
                        </Button>
                    )}
                </div>
            </div>

            {hydrated && data && hasFilters && filtered.length > 0 && (
                <p className="px-1 text-xs text-muted-foreground" aria-live="polite">
                    {t("list.showing", { count: filtered.length })}
                </p>
            )}

            {(isLoading || !hydrated) && (
                <div className="grid gap-3 sm:grid-cols-2">
                    {Array.from({ length: 10 }).map((_, i) => (
                        <Skeleton key={i} className="h-[86px] rounded-xl" />
                    ))}
                </div>
            )}

            {isError && (
                <ErrorState
                    message={error.message}
                    onRetry={() => refetch()}
                    retrying={isFetching}
                />
            )}

            {hydrated && data && filtered.length === 0 && (
                <p className="py-10 text-center text-sm text-muted-foreground">
                    {t("list.no_match")}
                </p>
            )}

            <ul className="grid gap-3 sm:grid-cols-2">
                {(hydrated ? filtered : []).map(({ s, part, span }) => (
                    <li key={s.number}>
                        <Link
                            href={AppRoutes.quran_surah({ surah: s.number })}
                            className="group block h-full rounded-xl focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                            <Card className="flex h-full items-center gap-4 rounded-xl px-4 py-3.5 transition-all group-hover:border-primary/40 group-hover:bg-accent/40 group-hover:shadow-md motion-safe:group-hover:-translate-y-0.5">
                                <span className="relative flex size-11 shrink-0 items-center justify-center">
                                    <span
                                        aria-hidden
                                        className="absolute size-8 rotate-45 rounded-md border border-primary/30 bg-secondary transition-colors group-hover:border-primary group-hover:bg-primary"
                                    />
                                    <span className="relative text-sm font-semibold text-secondary-foreground transition-colors group-hover:text-primary-foreground">
                                        {s.number}
                                    </span>
                                </span>

                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold">{names.name(s.number)}</p>
                                    {names.meaning(s.number) && (
                                        <p className="truncate text-xs text-muted-foreground">
                                            {names.meaning(s.number)}
                                        </p>
                                    )}
                                    <div className="mt-2 flex flex-wrap gap-1.5">
                                        <Badge variant="outline" className="px-2 py-0 text-[11px] font-medium">
                                            {placeLabel(s.revelationType)}
                                        </Badge>
                                        <Badge variant="secondary" className="px-2 py-0 text-[11px] font-medium">
                                            {t("common.ayah_count", { count: s.numberOfAyahs })}
                                        </Badge>
                                        <Badge variant="secondary" className="px-2 py-0 text-[11px] font-medium">
                                            {span[0] === span[1]
                                                ? t("list.juz_single", { n: span[0] })
                                                : t("list.juz_multi", { from: span[0], to: span[1] })}
                                        </Badge>
                                        {part && (part.from !== 1 || part.to !== s.numberOfAyahs) && (
                                            <Badge variant="outline" className="px-2 py-0 text-[11px] font-medium">
                                                {t("list.ayahs_in", { from: part.from, to: part.to })}
                                            </Badge>
                                        )}
                                    </div>
                                </div>

                                {names.lang !== "ar" && (
                                    <span
                                        dir="rtl"
                                        lang="ar"
                                        aria-hidden
                                        className="font-quran shrink-0 text-2xl leading-none text-primary"
                                    >
                                        {surahName("ar", s.number)}
                                    </span>
                                )}
                            </Card>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}