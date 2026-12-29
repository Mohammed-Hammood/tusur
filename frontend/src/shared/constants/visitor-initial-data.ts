import { VisitorTypes } from "@/shared/types";

export const VisitorDefaultData: VisitorTypes = {
    id: new Date().getTime(),
    visitor: "",
    visitor_id: new Date().getTime(),
    visited_pages: [],
    firstVisit: true,
    timestamp: new Date().toUTCString(),
    update: new Date().toUTCString(),
    settings: {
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
        controlPanel: {
            isVisible: true,
        },
        articles: {
            backgroundColor: "#FFFFFF",
            fontColor: "#000000",
            fontFamily: "site",
            fontSize: 14,
            lineHeight: 1.75,
            maxWidth: 1000,
        }
    },
}