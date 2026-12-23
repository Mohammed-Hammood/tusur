/**
 * Small syntax highlighter for the HTML compiler editor (HTML, with the CSS inside <style> and the JavaScript inside <script>).
 *
 * It returns HTML where every colored piece is `<span class="tok-NAME">`. Everything else is plain text.
 * Two rules keep it safe to show under a <textarea>:
 *  1. the visible text is exactly the source text (only tags are added), so the lines line up with the cursor;
 *  2. the source is always escaped (`<`, `>`, `&`), so it can be used with dangerouslySetInnerHTML.
 *
 * It is not a parser: broken code never throws, it is just colored as well as it can be.
 */

export type TokenName =
    | "comment" | "string" | "number" | "keyword" | "control" | "constant" | "function"
    | "property" | "tag" | "attr" | "selector" | "type" | "punct" | "regex" | "entity" | "meta" | "value";

/** Code longer than this is shown without colors, so typing stays fast. */
export const HIGHLIGHT_MAX_LENGTH = 300_000;

export const escapeHtml = (text: string): string =>
    text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const wrap = (name: TokenName, text: string): string =>
    text ? `<span class="tok-${name}">${escapeHtml(text)}</span>` : "";

/* ------------------------------------------------------------------ CSS */

const NESTED_RULES = /^\s*@(media|supports|layer|container|document|scope|starting-style)\b/i;

/** Pieces of a selector: `.class`, `#id`, `:hover`, `[attr]`, `div`, `50%`. */
const selectorRun = (text: string): string => {
    if (/^\s*@/.test(text)) return atRuleRun(text);
    const re = /(::?[\w-]+)|([.#][\w-]+)|(\[[^\]]*\])|([A-Za-z][\w-]*)|(\d+(?:\.\d+)?%)/g;
    let out = "";
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
        out += escapeHtml(text.slice(last, m.index));
        if (m[1] || m[2]) out += wrap("selector", m[0]);
        else if (m[3]) out += wrap("attr", m[0]);
        else if (m[4]) out += wrap("tag", m[0]);
        else out += wrap("number", m[0]);
        last = m.index + m[0].length;
    }
    return out + escapeHtml(text.slice(last));
};

/** `@media (min-width: 600px)`, `@import url(x)`, `@keyframes spin`. */
const atRuleRun = (text: string): string => {
    const re = /(@[\w-]+)|([\w-]+)(?=\s*:)|(-?(?:\d+\.?\d*|\.\d+)[a-zA-Z%]*)/g;
    let out = "";
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
        out += escapeHtml(text.slice(last, m.index));
        out += wrap(m[1] ? "keyword" : m[2] ? "property" : "number", m[0]);
        last = m.index + m[0].length;
    }
    return out + escapeHtml(text.slice(last));
};

/** A property value: `1px solid #fff`, `var(--x)`, `calc(100% - 2rem) !important`. */
const valueRun = (text: string): string => {
    const re = /(#[0-9a-fA-F]{3,8}\b)|(-?(?:\d+\.?\d*|\.\d+)(?:[a-zA-Z%]+)?)|(!important)|(--[\w-]+)|([A-Za-z_-][\w-]*)(?=\()|([A-Za-z_-][\w-]*)/g;
    let out = "";
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
        out += escapeHtml(text.slice(last, m.index));
        if (m[1] || m[2]) out += wrap("number", m[0]);
        else if (m[3]) out += wrap("keyword", m[0]);
        else if (m[4]) out += wrap("property", m[0]);
        else if (m[5]) out += wrap("function", m[0]);
        else out += wrap("value", m[0]);
        last = m.index + m[0].length;
    }
    return out + escapeHtml(text.slice(last));
};

/** A property name (the part before the colon). Leading/trailing spaces stay uncolored. */
const propertyRun = (text: string): string => {
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(text);
    if (!m) return escapeHtml(text);
    return escapeHtml(m[1]) + wrap("property", m[2]) + escapeHtml(m[3]);
};

export function highlightCss(src: string): string {
    const n = src.length;
    // "rules": selectors and nested at-rules (@media ...). "decl": `property: value;` lines.
    const stack: ("rules" | "decl")[] = ["rules"];
    let out = "";
    let inValue = false;
    let paren = 0;
    let runStart = 0;
    let preludeStart = 0;
    let i = 0;

    const flush = (end: number) => {
        if (end > runStart) {
            const text = src.slice(runStart, end);
            const context = stack[stack.length - 1];
            out += context === "rules" ? selectorRun(text) : inValue ? valueRun(text) : propertyRun(text);
        }
        runStart = end;
    };
    const delimiter = (text: string) => {
        out += escapeHtml(text);
        i++;
        runStart = preludeStart = i;
    };

    while (i < n) {
        const ch = src[i];

        if (ch === "/" && src[i + 1] === "*") {
            flush(i);
            const end = src.indexOf("*/", i + 2);
            const stop = end === -1 ? n : end + 2;
            out += wrap("comment", src.slice(i, stop));
            i = runStart = stop;
            continue;
        }
        if (ch === '"' || ch === "'") {
            flush(i);
            let j = i + 1;
            while (j < n && src[j] !== ch && src[j] !== "\n") j += src[j] === "\\" ? 2 : 1;
            const stop = Math.min(src[j] === ch ? j + 1 : j, n);
            out += wrap("string", src.slice(i, stop));
            i = runStart = stop;
            continue;
        }
        if (ch === "(") paren++;
        else if (ch === ")") paren = Math.max(0, paren - 1);
        else if (paren === 0) {
            if (ch === "{") {
                flush(i);
                const prelude = src.slice(preludeStart, i).replace(/\/\*[\s\S]*?\*\//g, "");
                const next = stack[stack.length - 1] === "rules" && NESTED_RULES.test(prelude) ? "rules" : "decl";
                out += "{";
                stack.push(next);
                inValue = false;
                i++;
                runStart = preludeStart = i;
                continue;
            }
            if (ch === "}") {
                flush(i);
                if (stack.length > 1) stack.pop();
                inValue = false;
                delimiter("}");
                continue;
            }
            if (ch === ";") {
                flush(i);
                inValue = false;
                delimiter(";");
                continue;
            }
            if (ch === ":" && stack[stack.length - 1] === "decl" && !inValue) {
                flush(i);
                inValue = true;
                out += ":";
                i++;
                runStart = i;
                continue;
            }
        }
        i++;
    }
    flush(n);
    return out;
}

/* ----------------------------------------------------------- JavaScript */

const JS_KEYWORDS = new Set([
    "const", "let", "var", "function", "class", "extends", "new", "typeof", "instanceof", "in", "of", "delete",
    "void", "async", "static", "this", "super", "with", "debugger",
]);
const JS_CONTROL = new Set([
    "if", "else", "for", "while", "do", "switch", "case", "default", "break", "continue", "return", "throw",
    "try", "catch", "finally", "await", "yield", "import", "export",
]);
const JS_CONSTANTS = new Set(["true", "false", "null", "undefined", "NaN", "Infinity"]);
const JS_GLOBALS = new Set([
    "console", "document", "window", "Math", "JSON", "Promise", "Array", "Object", "String", "Number", "Boolean",
    "Date", "RegExp", "Map", "Set", "WeakMap", "WeakSet", "Symbol", "Error", "localStorage", "sessionStorage",
    "navigator", "location", "history", "fetch", "setTimeout", "setInterval", "clearTimeout", "clearInterval",
    "requestAnimationFrame", "parseInt", "parseFloat", "isNaN", "alert", "globalThis", "Intl", "URL",
]);
/** After these words a "/" starts a regular expression, not a division. */
const REGEX_AFTER_WORD = new Set([
    "return", "typeof", "instanceof", "in", "of", "new", "delete", "void", "throw", "case", "do", "else", "yield", "await",
]);

type Previous = { kind: "word" | "value" | "punct"; text: string } | null;

const regexAllowed = (prev: Previous): boolean => {
    if (!prev) return true;
    if (prev.kind === "punct") return !/^[)\]}]$/.test(prev.text);
    if (prev.kind === "word") return REGEX_AFTER_WORD.has(prev.text);
    return false;
};

/** Index of the "}" that closes a `${` (the text starts right after the "${"). */
const findTemplateExpressionEnd = (src: string, from: number): number => {
    let depth = 1;
    let i = from;
    while (i < src.length) {
        const ch = src[i];
        if (ch === '"' || ch === "'" || ch === "`") {
            i++;
            while (i < src.length && src[i] !== ch) i += src[i] === "\\" ? 2 : 1;
        } else if (ch === "{") depth++;
        else if (ch === "}" && --depth === 0) return i;
        i++;
    }
    return src.length;
};

export function highlightJs(src: string): string {
    const n = src.length;
    let out = "";
    let i = 0;
    let prev: Previous = null;

    const NUMBER = /0[xX][\da-fA-F_]+n?|0[bB][01_]+n?|0[oO][0-7_]+n?|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?n?/y;
    const WORD = /[\p{L}_$][\p{L}\p{N}_$]*/uy;
    const SPACE = /\s+/y;

    while (i < n) {
        const ch = src[i];

        SPACE.lastIndex = i;
        const space = SPACE.exec(src);
        if (space) {
            out += escapeHtml(space[0]);
            i += space[0].length;
            continue;
        }

        if (ch === "/" && src[i + 1] === "/") {
            const end = src.indexOf("\n", i);
            const stop = end === -1 ? n : end;
            out += wrap("comment", src.slice(i, stop));
            i = stop;
            continue;
        }
        if (ch === "/" && src[i + 1] === "*") {
            const end = src.indexOf("*/", i + 2);
            const stop = end === -1 ? n : end + 2;
            out += wrap("comment", src.slice(i, stop));
            i = stop;
            continue;
        }

        if (ch === '"' || ch === "'") {
            let j = i + 1;
            while (j < n && src[j] !== ch && src[j] !== "\n") j += src[j] === "\\" ? 2 : 1;
            const stop = Math.min(src[j] === ch ? j + 1 : j, n);
            out += wrap("string", src.slice(i, stop));
            i = stop;
            prev = { kind: "value", text: ch };
            continue;
        }

        if (ch === "`") {
            let j = i + 1;
            let chunkStart = i;
            while (j < n && src[j] !== "`") {
                if (src[j] === "\\") { j += 2; continue; }
                if (src[j] === "$" && src[j + 1] === "{") {
                    out += wrap("string", src.slice(chunkStart, j));
                    const end = findTemplateExpressionEnd(src, j + 2);
                    out += wrap("keyword", "${") + highlightJs(src.slice(j + 2, end));
                    if (end < n) out += wrap("keyword", "}");
                    j = chunkStart = Math.min(end + 1, n);
                    continue;
                }
                j++;
            }
            const stop = Math.min(j + 1, n);
            out += wrap("string", src.slice(chunkStart, stop));
            i = stop;
            prev = { kind: "value", text: "`" };
            continue;
        }

        if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(src[i + 1] ?? ""))) {
            NUMBER.lastIndex = i;
            const m = NUMBER.exec(src);
            if (m) {
                out += wrap("number", m[0]);
                i += m[0].length;
                prev = { kind: "value", text: m[0] };
                continue;
            }
        }

        if (ch === "/" && regexAllowed(prev)) {
            let j = i + 1;
            let inClass = false;
            while (j < n && src[j] !== "\n") {
                if (src[j] === "\\") { j += 2; continue; }
                if (src[j] === "[") inClass = true;
                else if (src[j] === "]") inClass = false;
                else if (src[j] === "/" && !inClass) break;
                j++;
            }
            if (src[j] === "/") {
                j++;
                while (j < n && /[a-z]/i.test(src[j])) j++;
                out += wrap("regex", src.slice(i, j));
                i = j;
                prev = { kind: "value", text: "/" };
                continue;
            }
        }

        WORD.lastIndex = i;
        const word = WORD.exec(src);
        if (word) {
            const text = word[0];
            let k = i + text.length;
            while (k < n && (src[k] === " " || src[k] === "\t")) k++;
            const isCall = src[k] === "(";
            const afterDot = prev?.kind === "punct" && prev.text === ".";
            const afterWord = prev?.kind === "word" ? prev.text : "";

            if (afterDot) out += wrap(isCall ? "function" : "property", text);
            else if (JS_CONSTANTS.has(text)) out += wrap("constant", text);
            else if (JS_CONTROL.has(text)) out += wrap("control", text);
            else if (JS_KEYWORDS.has(text)) out += wrap("keyword", text);
            else if (afterWord === "function" || isCall) out += wrap("function", text);
            else if (afterWord === "class" || JS_GLOBALS.has(text) || /^[A-Z][\w$]*$/.test(text) && /[a-z]/.test(text)) out += wrap("type", text);
            else out += escapeHtml(text);

            i += text.length;
            prev = { kind: "word", text };
            continue;
        }

        out += escapeHtml(ch);
        i++;
        prev = { kind: "punct", text: ch };
    }
    return out;
}

/* ----------------------------------------------------------------- HTML */

/** `&amp;` `&#169;` in text and attribute values. */
const textRun = (text: string): string =>
    text.replace(/(&#?\w+;)|([^&]+|&)/g, (_all, entity: string | undefined, rest: string | undefined) =>
        entity ? wrap("entity", entity) : escapeHtml(rest ?? ""));

/** Script types that are not JavaScript (json, templates, ...) stay uncolored. */
const isJavaScriptType = (openTag: string): boolean => {
    const m = /\stype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(openTag);
    const type = (m?.[1] ?? m?.[2] ?? m?.[3] ?? "").trim().toLowerCase();
    return type === "" || /javascript|ecmascript|^module$|babel|jsx/.test(type);
};

const TAG_OPEN = /<(\/?)([A-Za-z][^\s/>]*)/y;
const ATTRIBUTE = /(\s+)|(\/?>)|(=)|("[^"]*"?|'[^']*'?)|([^\s=/>"']+)|(\/)/y;

export function highlightHtml(src: string): string {
    const n = src.length;
    let out = "";
    let i = 0;

    while (i < n) {
        const lt = src.indexOf("<", i);
        if (lt === -1) {
            out += textRun(src.slice(i));
            break;
        }
        if (lt > i) out += textRun(src.slice(i, lt));
        i = lt;

        if (src.startsWith("<!--", i)) {
            const end = src.indexOf("-->", i + 4);
            const stop = end === -1 ? n : end + 3;
            out += wrap("comment", src.slice(i, stop));
            i = stop;
            continue;
        }
        if (src[i + 1] === "!" || src[i + 1] === "?") {
            const end = src.indexOf(">", i);
            const stop = end === -1 ? n : end + 1;
            out += wrap("meta", src.slice(i, stop));
            i = stop;
            continue;
        }

        TAG_OPEN.lastIndex = i;
        const open = TAG_OPEN.exec(src);
        if (!open) {
            out += "&lt;";
            i++;
            continue;
        }

        const closing = open[1] === "/";
        const name = open[2];
        const tagStart = i;
        out += wrap("punct", closing ? "</" : "<") + wrap("tag", name);
        i += open[0].length;

        let selfClosing = false;
        let afterEquals = false;
        while (i < n) {
            ATTRIBUTE.lastIndex = i;
            const m = ATTRIBUTE.exec(src);
            if (!m) {
                out += escapeHtml(src[i]);
                i++;
                continue;
            }
            i += m[0].length;
            if (m[1]) out += m[1];
            else if (m[2]) {
                selfClosing = m[2][0] === "/";
                out += wrap("punct", m[2]);
                break;
            } else if (m[3]) {
                out += wrap("punct", "=");
                afterEquals = true;
                continue;
            } else if (m[4]) out += wrap("string", m[4]);
            else if (m[5]) out += afterEquals ? wrap("string", m[5]) : wrap("attr", m[5]);
            else out += wrap("punct", m[6]);
            if (!m[1]) afterEquals = false;
        }

        // the code of <style> and <script> is CSS and JavaScript
        const lower = name.toLowerCase();
        if (!closing && !selfClosing && (lower === "style" || lower === "script")) {
            const closeTag = new RegExp(`</${lower}`, "gi");
            closeTag.lastIndex = i;
            const found = closeTag.exec(src);
            const bodyEnd = found ? found.index : n;
            const body = src.slice(i, bodyEnd);
            if (lower === "style") out += highlightCss(body);
            else out += isJavaScriptType(src.slice(tagStart, i)) ? highlightJs(body) : escapeHtml(body);
            i = bodyEnd;
        }
    }
    return out;
}

/** The highlighted HTML of the editor. Very long code is only escaped. */
export function highlightCode(code: string): string {
    return code.length > HIGHLIGHT_MAX_LENGTH ? escapeHtml(code) : highlightHtml(code);
}
