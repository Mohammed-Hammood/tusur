"use client";

import { AppHeading } from "@/components/shared/app-heading";
import { useTranslation } from "react-i18next";

export function HomeHeader() {
  const { t } = useTranslation();
  return (
    <section className="rounded-2xl border bg-linear-to-b from-secondary to-card px-4 py-8 text-center shadow-xs sm:py-10">
      <p
        dir="rtl"
        lang="ar"
        className="font-quran text-3xl leading-loose text-primary sm:text-5xl"
      >
        بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
      </p>

      <div aria-hidden className="mx-auto my-3 flex w-44 items-center gap-2">
        <span className="h-px flex-1 bg-primary/25" />
        <span className="size-1.5 rotate-45 bg-primary/70" />
        <span className="h-px flex-1 bg-primary/25" />
      </div>

      <AppHeading icon="quran" className="justify-center font-semibold sm:text-3xl">
        {t("home.title")}
      </AppHeading>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
        {t("home.subtitle")}
      </p>
    </section>
  );
}