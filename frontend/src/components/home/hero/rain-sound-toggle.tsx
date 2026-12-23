"use client"
import { useTranslation } from "react-i18next"
import { RiVolumeMuteLine, RiVolumeUpLine } from "react-icons/ri"
import { cn } from "@/shared/lib/cn"
import { HOME_CARD, HOME_CARD_HOVER } from "../constants"
import { RAIN_TOGGLE_ATTR, useRainSound } from "../hooks/use-rain-sound"

/** Round button that turns the rain sound of the home page on and off. */
export function RainSoundToggle({ className }: { className?: string }) {
    const { t } = useTranslation("common")
    const { playing, toggle } = useRainSound()
    const label = t(playing ? "home_rain_sound_off" : "home_rain_sound_on")

    return (
        <button
            type="button"
            {...{ [RAIN_TOGGLE_ATTR]: "" }}
            onClick={toggle}
            aria-pressed={playing}
            aria-label={label}
            title={label}
            className={cn(
                "flex size-10 items-center justify-center rounded-full transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                HOME_CARD,
                HOME_CARD_HOVER,
                playing && "border-white/40 bg-white/15",
                className,
            )}
        >
            {playing ? <RiVolumeUpLine aria-hidden className="size-5" /> : <RiVolumeMuteLine aria-hidden className="size-5" />}
        </button>
    )
}
