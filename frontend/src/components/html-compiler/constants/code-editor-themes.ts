import type { HtmlCompilerThemeT } from "@/shared/types";

/**
 * Colors of the code editor, one set per theme (VS Code "Dark+" and "Light+").
 * They are plain Tailwind classes. The colored pieces are made by the highlighter
 * (`<span class="tok-...">`), so they are styled with `[&_.tok-...]` variants on the editor.
 */
export type CodeEditorThemeClasses = {
    /** The whole editor pane (background and text color). */
    surface: string
    /** The bars above and below the editor and above the result. */
    bar: string
    /** The cursor. */
    caret: string
    /** The selected text. */
    selection: string
    /** The colors of the highlighted code. */
    tokens: string
}

export const CODE_EDITOR_THEMES: Record<HtmlCompilerThemeT, CodeEditorThemeClasses> = {
    dark: {
        surface: "bg-[#1e1e1e] text-[#d4d4d4]",
        bar: "border-[#333333] bg-[#252526] text-[#cccccc]",
        caret: "caret-[#aeafad]",
        selection: "selection:bg-[#264f78]/70",
        tokens: [
            "[&_.tok-comment]:italic [&_.tok-comment]:text-[#6a9955]",
            "[&_.tok-string]:text-[#ce9178]",
            "[&_.tok-number]:text-[#b5cea8]",
            "[&_.tok-keyword]:text-[#569cd6]",
            "[&_.tok-control]:text-[#c586c0]",
            "[&_.tok-constant]:text-[#569cd6]",
            "[&_.tok-function]:text-[#dcdcaa]",
            "[&_.tok-property]:text-[#9cdcfe]",
            "[&_.tok-tag]:text-[#569cd6]",
            "[&_.tok-attr]:text-[#9cdcfe]",
            "[&_.tok-selector]:text-[#d7ba7d]",
            "[&_.tok-type]:text-[#4ec9b0]",
            "[&_.tok-punct]:text-[#808080]",
            "[&_.tok-regex]:text-[#d16969]",
            "[&_.tok-entity]:text-[#4ec9b0]",
            "[&_.tok-meta]:text-[#808080]",
            "[&_.tok-value]:text-[#ce9178]",
        ].join(" "),
    },
    light: {
        surface: "bg-white text-[#1f1f1f]",
        bar: "border-[#e5e5e5] bg-[#f3f3f3] text-[#3b3b3b]",
        caret: "caret-[#000000]",
        selection: "selection:bg-[#add6ff]/70",
        tokens: [
            "[&_.tok-comment]:italic [&_.tok-comment]:text-[#008000]",
            "[&_.tok-string]:text-[#a31515]",
            "[&_.tok-number]:text-[#098658]",
            "[&_.tok-keyword]:text-[#0000ff]",
            "[&_.tok-control]:text-[#af00db]",
            "[&_.tok-constant]:text-[#0000ff]",
            "[&_.tok-function]:text-[#795e26]",
            "[&_.tok-property]:text-[#e50000]",
            "[&_.tok-tag]:text-[#800000]",
            "[&_.tok-attr]:text-[#e50000]",
            "[&_.tok-selector]:text-[#800000]",
            "[&_.tok-type]:text-[#267f99]",
            "[&_.tok-punct]:text-[#800000]",
            "[&_.tok-regex]:text-[#811f3f]",
            "[&_.tok-entity]:text-[#ee0000]",
            "[&_.tok-meta]:text-[#0000ff]",
            "[&_.tok-value]:text-[#0451a5]",
        ].join(" "),
    },
}
