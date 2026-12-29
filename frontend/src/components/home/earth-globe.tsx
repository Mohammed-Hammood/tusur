import { AppsImages } from "@/shared/constants/images"
import { cn } from "@/shared/lib/cn"

/**
 * A turning Earth, in CSS only: a round window on a flat world map that slides sideways
 * (keyframes EarthSpin in styles/globals.css), with shading for the night side and a blue atmosphere.
 * The map is twice as wide as tall (equirectangular) and drawn 130% of the globe high, so one turn = 2.6 globe widths.
 * Visitors who ask their system for less motion see it still.
 */
export function EarthGlobe({ className }: { className?: string }) {
    return (
        <div aria-hidden className={cn("relative shrink-0 rounded-full", className)}>
            {/* the atmosphere: a soft blue glow around the planet */}
            <div className="absolute -inset-3 rounded-full bg-sky-400/25 blur-xl" />
            <div
                className="absolute inset-0 rounded-full bg-[#0b2a5b] motion-reduce:![animation:none]"
                style={{
                    backgroundImage: `url(${AppsImages.earth})`,
                    // taller than the globe: the flat white rows of the poles are cut off (keep in step with EarthSpin)
                    backgroundSize: "auto 130%",
                    backgroundRepeat: "repeat-x",
                    animation: "EarthSpin 40s linear infinite",
                }}
            />
            {/* light from the top start, night on the other side, and a thin bright rim */}
            <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_28%,rgba(255,255,255,0.28)_0%,transparent_32%,transparent_55%,rgba(0,0,0,0.55)_78%,rgba(0,0,0,0.8)_100%)]" />
            <div className="absolute inset-0 rounded-full shadow-[inset_0_0_12px_rgba(140,200,255,0.55),0_0_24px_rgba(56,140,255,0.35)]" />
        </div>
    )
}
