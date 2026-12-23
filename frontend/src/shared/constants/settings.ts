/** The site settings (colors, font, sidebar...) until the visitor changes them. Saved in the `settings` cookie. */
export const DEFAULT_SETTINGS: SettingsT = {
    header: {
        backgroundColor: [0, 0, 0, 0.9],
        color: [255, 255, 255, 1],
        opacity: 80,
        marginsColor: [255, 0, 0, 1],
    },
    pathBar: {
        isVisible: true
    },
    footer: {
        color: [255, 255, 255, 1],
        backgroundColor: [0, 0, 0, 0.9],
        opacity: 90,
        marginsColor: [255, 0, 0, 1],
    },
    body: {
        fontFamily: "system-ui",
        backgroundColor: [10, 10, 10, 1],
        opacity: 100,
    },
    trackers: {
        progressBarVisibility: true,
    },
    sidebar: {
        color: [255, 255, 255, 1],
        backgroundColor: [0, 0, 0, 0.9],
        marginsColor: [0, 0, 0, 1],
        direction: "left",
        opacity: 80,
        isVisible: true,
        hoverColor: "red",
        // opened to its full width beside the page (desktop only: on phones it stays thin)
        isExpanded: false,
    },
    progressBar: {
        backgroundColor: [255, 99, 71, 1],
        opacity: 80,
        isVisible: true,
    },
    scrollToTop: {
        isVisible: true,
    },
    cards: {
        backgroundColor: [255, 255, 255, 1],
        opacity: 100,
        color: [2, 8, 23, 1],
    },
}
