
type LocaleT = "en" | "ru" | "ar" | "fa" | "es";


type SettingsT = {
    sidebar: {
        color: number[];
        backgroundColor: number[];
        marginsColor: number[];
        direction: string;
        isVisible: boolean;
        opacity: number;
        hoverColor: string;
        isExpanded: boolean;
    };
    pathBar: {
        isVisible: boolean;
    };
    body: {
        fontFamily: string;
        backgroundColor: number[];
        opacity: number;
    }
    header: {
        marginsColor: number[];
        color: number[];
        opacity: number;
        backgroundColor: number[];
    }
    trackers: {
        progressBarVisibility: boolean;
    },
    footer: {
        color: number[];
        backgroundColor: number[];
        marginsColor: number[];
        opacity: number;
    }
    progressBar: {
        backgroundColor: number[];
        opacity: number;
        isVisible: boolean;
    }
    scrollToTop: {
        isVisible: boolean;
    }
    cards: {
        backgroundColor: number[];
        opacity: number
        color: number[];
    }
};

type TimingsT = {
    Asr: string;
    Dhuhr: string;
    Fajr: string;
    Firstthird: string;
    Imsak: string;
    Isha: string;
    Lastthird: string;
    Maghrib: string;
    Midnight: string;
    Sunrise: string;
    Sunset: string;
}
/**
 * React 19 no longer declares the global `JSX` namespace; many components still write `JSX.Element`
 * as their return type. This keeps that name pointing at React's JSX element type.
 */
declare namespace JSX {
    type Element = import("react").JSX.Element;
}
