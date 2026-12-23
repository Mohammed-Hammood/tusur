// Types used only by the HTML compiler mini-app.
import type { HtmlCompilerThemeT } from "@/shared/types"

/** "desktop": editor and result side by side. "mobile": editor above the result. */
export type HtmlCompilerOrientationT = "mobile" | "desktop"

/** What is saved on this device (under `wot:html-compiler`). */
export type HtmlCompilerStorageTypes = {
    code: string;
    /** Theme of the editor. */
    theme: HtmlCompilerThemeT;
    fontSize: number;
    orientation: HtmlCompilerOrientationT;
    /** Share of the editor in the editor/result split, in percent. */
    splitRatio: number;
    /** Run the code by itself while typing. */
    instantRun: boolean;
}
