import { AppsImages } from "@/shared/constants/images"

const LAYERS = 4

/**
 * The animated starry sky behind the home page (the background of the first home page):
 * layers of the same stars picture, each turned and timed differently, twinkle and slowly grow.
 * Fixed behind everything; the keyframes StarAnimation and StarMove are in styles/globals.css.
 */
export function StarsBackground() {
    return (
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-black">
            {Array.from({ length: LAYERS }, (_, i) => (
                <span
                    key={i}
                    className="absolute inset-0 [transition:1s]"
                    style={{
                        background: `url(${AppsImages.stars})`,
                        animation: `StarAnimation ${LAYERS * 2}s ease-in-out -${i}s infinite, StarMove ${LAYERS * 2}s linear -${i}s infinite`,
                        rotate: `${i * 50}deg`,
                    }}
                />
            ))}
        </div>
    )
}
