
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
    };
    pathBar: {
        isVisible: boolean;
    };
    body: {
        fontFamily: string;
        backgroundColor: number[];
        opacity: number;
    }
    controlPanel: {
        isVisible: boolean;
    }
    header: {
        marginsColor: number[];
        color: number[];
        opacity: number;
        backgroundColor: number[];
    }
    articles:{
        maxWidth: number;
        fontSize: number;
        backgroundColor: string;
        fontColor: string;
        fontFamily: string;
        /** Space between the lines of the article text (a multiple of the font size). */
        lineHeight: number;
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

/**
 * React 19 no longer declares the global `JSX` namespace; many components still write `JSX.Element`
 * as their return type. This keeps that name pointing at React's JSX element type.
 */
declare namespace JSX {
    type Element = import("react").JSX.Element;
}
