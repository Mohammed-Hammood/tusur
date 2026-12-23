"use client";

import { AppRoutes } from "@/shared/routes";
import { TRANSLATIONS, getTranslation, searchIndex, type SearchScope } from "../lib";
import { Fragment, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSavedData } from "@/components/shared/hooks";
import { useDebouncedValue } from "@/components/shared/hooks/useDebouncedValue";
import { useSurahName, useSearchIndex } from "@/components/quran/hooks"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Badge,
    Card,
    Input,
    Skeleton,
} from "@/components/shared/shadcn-ui";
import { ErrorState, QuranLink as Link } from "../shared";
import { useQuranSettingsStore } from "../store";

const MAX_RESULTS = 50;
const MIN_CHARS = 2;

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Wrap whitespace-separated query words in <mark> (translations only). */
function Highlight({ text, query }: { text: string; query: string }) {
  const words = query.trim().split(/\s+/).filter(Boolean).map(escapeRegExp);
  if (words.length === 0) return <>{text}</>;
  const parts = text.split(new RegExp(`(${words.join("|")})`, "gi"));
  const lower = new Set(words.map((w) => w.toLowerCase()));
  return (
    <>
      {parts.map((part, i) =>
        lower.has(part.toLowerCase()) ? (
          <mark key={i} className="rounded bg-primary/20 px-0.5 text-foreground">
            {part}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export function SearchView() {
  const { t } = useTranslation();
  const names = useSurahName();
  const hydrated = useSavedData(useQuranSettingsStore);
  const selected = useQuranSettingsStore((s) => s.translations);
  const arabicFontSize = useQuranSettingsStore((s) => s.arabicFontSize);
  const [input, setInput] = useState("");
  // null = follow the first translation chosen in settings.
  const [choice, setChoice] = useState<SearchScope | null>(null);
  const query = useDebouncedValue(input, 250);

  const scope: SearchScope = choice ?? selected[0] ?? "en";
  const isArabic = scope === "ar";
  const active = hydrated && query.trim().length >= MIN_CHARS;

  // The whole-Quran index is loaded from bundled JSON the first time it's needed.
  const index = useSearchIndex(scope, active);

  const found = useMemo(
    () => (index.data && active ? searchIndex(index.data, query) : null),
    [index.data, active, query],
  );

  const tooShort = input.trim().length > 0 && input.trim().length < MIN_CHARS;
  const lang = getTranslation(scope) ?? TRANSLATIONS[0];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold tracking-tight">{t("search.title")}</h1>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute inset-s-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isArabic ? "ابحث في القرآن…" : t("search.placeholder")}
            aria-label={t("search.aria")}
            dir={isArabic ? "rtl" : "ltr"}
            className="ps-9"
            autoFocus
          />
        </div>
        <Select value={scope} onValueChange={setChoice}>
          <SelectTrigger className="sm:w-64" aria-label={t("search.in")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="z-1100 max-h-80">
            <SelectItem value="ar">{t("search.arabic_text")}</SelectItem>
            {TRANSLATIONS.map((tr) => (
              <SelectItem key={tr.id} value={tr.id}>
                {tr.label} — {tr.translator}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {tooShort && (
        <p className="text-sm text-muted-foreground">
          {t("search.min_chars", { count: MIN_CHARS })}
        </p>
      )}

      {active && index.isLoading && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      )}

      {index.isError && (
        <ErrorState
          message={index.error.message}
          onRetry={() => index.refetch()}
          retrying={index.isFetching}
        />
      )}

      {found && (
        <>
          <p className="text-sm text-muted-foreground">
            {found.results.length === 0
              ? t("search.none", { q: query.trim() })
              : `${t("search.results", { count: found.results.length })}${
                  found.results.length > MAX_RESULTS
                    ? ` — ${t("search.showing_first", { count: MAX_RESULTS })}`
                    : ""
                }`}
          </p>
          <ul className="flex flex-col gap-3">
            {found.results.slice(0, MAX_RESULTS).map((m) => (
              <li key={`${m.surah}:${m.ayah}`}>
                <Link href={AppRoutes.quran_surah({ surah: m.surah, ayah: m.ayah })}>
                  <Card className="flex flex-col gap-2 px-4 py-3 transition-colors hover:border-primary/50 hover:bg-accent/50">
                    <div>
                      <Badge variant="secondary">
                        {names.name(m.surah)} {m.surah}:{m.ayah}
                      </Badge>
                    </div>
                    {isArabic ? (
                      <p dir="rtl" lang="ar" className="font-quran text-start leading-loose" style={{ fontSize: arabicFontSize }}>
                        {m.text}
                      </p>
                    ) : (
                      <p
                        dir={lang.rtl ? "rtl" : "ltr"}
                        className="text-sm leading-relaxed text-start"
                      >
                        <Highlight text={m.text} query={query} />
                      </p>
                    )}
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {!input.trim() && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {t("search.hint")}
        </p>
      )}
    </div>
  );
}
