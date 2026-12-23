import type { IconType } from "react-icons";
import { FaBookQuran, FaKaaba } from "react-icons/fa6";
import { GiSnake } from "react-icons/gi";
import {
    RiArrowLeftLine,
    RiArrowLeftRightFill,
    RiArrowRightLine,
    RiArticleFill,
    RiBookFill,
    RiBookOpenFill,
    RiBracketsFill,
    RiCalculatorFill,
    RiCalendarEventFill,
    RiChat3Fill,
    RiContrastFill,
    RiDoubleQuotesL,
    RiExchangeDollarFill,
    RiFocus3Fill,
    RiFullscreenExitFill,
    RiFullscreenFill,
    RiGamepadFill,
    RiGridFill,
    RiHashtag,
    RiHeart3Fill,
    RiHtml5Fill,
    RiImage2Fill,
    RiKeyboardBoxFill,
    RiLockUnlockFill,
    RiMap2Fill,
    RiMovie2Fill,
    RiNotification3Fill,
    RiProgress5Fill,
    RiQrCodeFill,
    RiQuillPenFill,
    RiRouteFill,
    RiSearchLine,
    RiSettings3Fill,
    RiShieldKeyholeFill,
    RiMarkdownFill,
    RiNewspaperFill,
    RiSpyFill,
    RiStackFill,
    RiCarFill,
    RiTeamFill,
    RiTimerFill,
    RiTranslate2,
} from "react-icons/ri";

/**
 * Icons chosen by name in data (the `icon` of an app in apps-list.ts, the sidebar items).
 * Icons written directly in a component import them from react-icons instead.
 * Mostly Remix icons (react-icons/ri); a few meanings Remix doesn't have come from other react-icons sets.
 */
export const APP_ICONS = {
    // apps
    articles: RiArticleFill,
    books: RiBookFill,
    movies: RiMovie2Fill,
    gallery: RiImage2Fill,
    quote: RiDoubleQuotesL,
    progress: RiProgress5Fill,
    prayer: FaKaaba,
    calendar: RiCalendarEventFill,
    hadith: RiBookOpenFill,
    stopwatch: RiTimerFill,
    currency: RiExchangeDollarFill,
    html: RiHtml5Fill,
    calculator: RiCalculatorFill,
    matrix: RiBracketsFill,
    typing: RiKeyboardBoxFill,
    route: RiRouteFill,
    grid: RiGridFill,
    snake: GiSnake,
    quran: FaBookQuran,
    "math-game": RiGamepadFill,
    language: RiTranslate2,
    convert: RiArrowLeftRightFill,
    "number-base": RiHashtag,
    focus: RiFocus3Fill,
    "zip-recover": RiLockUnlockFill,
    "password-strength": RiShieldKeyholeFill,
    markdown: RiMarkdownFill,
    qr: RiQrCodeFill,
    technologies: RiStackFill,
    cars: RiCarFill,
    news: RiNewspaperFill,
    maps: RiMap2Fill,
    // sidebar
    favorites: RiHeart3Fill,
    posts: RiQuillPenFill,
    users: RiTeamFill,
    admin: RiSpyFill,
    "arrow-left": RiArrowLeftLine,
    "arrow-right": RiArrowRightLine,
    search: RiSearchLine,
    theme: RiContrastFill,
    fullscreen: RiFullscreenFill,
    "fullscreen-exit": RiFullscreenExitFill,
    settings: RiSettings3Fill,
    notifications: RiNotification3Fill,
    messages: RiChat3Fill,
} satisfies Record<string, IconType>;

export type AppIconName = keyof typeof APP_ICONS;

export const isAppIconName = (name: string): name is AppIconName => name in APP_ICONS;

type Props = {
    name: string;
    className?: string;
};

/** An icon from APP_ICONS. It takes the text color (currentColor), so text / hover classes color it. */
export function AppIcon({ name, className }: Props) {
    const Icon = isAppIconName(name) ? APP_ICONS[name] : RiGridFill;
    return <Icon aria-hidden className={className} />;
}
