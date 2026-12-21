import type { IconType } from "react-icons";
import {
    RiArrowLeftLine,
    RiArrowRightLine,
    RiArticleFill,
    RiContrastFill,
    RiFullscreenExitFill,
    RiFullscreenFill,
    RiGridFill,
    RiImage2Fill,
    RiNotification3Fill,
    RiProgress5Fill,
    RiSettings3Fill,
    RiTeamFill,
    RiTranslate2,
} from "react-icons/ri";

/**
 * Icons chosen by name in data (the `icon` of an app in appsList, the sidebar items).
 * Icons written directly in a component import them from react-icons instead.
 */
export const APP_ICONS = {
    // apps
    articles: RiArticleFill,
    gallery: RiImage2Fill,
    progress: RiProgress5Fill,
    // sidebar
    users: RiTeamFill,
    notifications: RiNotification3Fill,
    language: RiTranslate2,
    theme: RiContrastFill,
    settings: RiSettings3Fill,
    "arrow-left": RiArrowLeftLine,
    "arrow-right": RiArrowRightLine,
    fullscreen: RiFullscreenFill,
    "fullscreen-exit": RiFullscreenExitFill,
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
