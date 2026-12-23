/**
 * The home page is drawn over the stars background (always dark, whatever the theme): its cards are frosted glass -
 * a faint white tint with the background blurred behind it, white text and a faint white border.
 */
export const HOME_CARD = "border border-white/15 bg-white/5 text-white shadow-none backdrop-blur-xs"
/** Hover of a home card that is a link. */
export const HOME_CARD_HOVER = "hover:border-white/40 hover:bg-white/10"
/** Secondary text (descriptions, dates) on the home page. */
export const HOME_MUTED = "text-white/70"
/** Home hero title and tagline: color-cycling glowing text; white with its glow for people who ask for less motion. */
export const HERO_GLOW_TEXT =
    "animate-hero-glow motion-reduce:animate-none motion-reduce:text-white motion-reduce:[text-shadow:0_0_8px_rgba(255,255,255,0.7),0_2px_4px_rgba(0,0,0,0.8)]"
