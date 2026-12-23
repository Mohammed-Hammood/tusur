"use client"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"
import { MAP_STYLES } from "../constants/maps-constants"
import { useMapsData } from "../hooks/use-maps-data"
import { useMapsStore } from "../store/maps-store"

/** The card that switches between the Normal, Light and Dark map styles. */
export function MapStyleSettings() {
    const { t } = useTranslation()
    // the saved style shows here even before the map has loaded
    const ready = useMapsData()
    const saved = useMapsStore((state) => state.style)
    const current = ready ? saved : null
    const setStyle = useMapsStore((state) => state.setStyle)

    return (
        <CollapsibleSideCard title={t("map_style")} label={t("map_style")}>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t("map_style")}>
                {MAP_STYLES.map((style) => (
                    <Button key={style} type="button" variant="outline" aria-pressed={current === style}
                        className={current === style ? "border-highlight bg-highlight/10" : undefined}
                        onClick={() => setStyle(style)}>
                        {t(`style_${style}`)}
                    </Button>
                ))}
            </div>
        </CollapsibleSideCard>
    )
}
