"use client";
import { useState, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { useTranslation } from "react-i18next";
import { RiCheckLine, RiFileCopyLine } from "react-icons/ri";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { dracula } from "react-syntax-highlighter/dist/esm/styles/prism";

const COPIED_MS = 1500;

/** A fenced code block: the language, a copy button and the highlighted code (always left to right). */
function CodeBlock({ language, code }: { language: string; code: string }) {
    const { t } = useTranslation("common");
    const [copied, setCopied] = useState(false);

    const copy = () => {
        navigator.clipboard?.writeText(code).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), COPIED_MS);
        }).catch(() => {});
    };

    return (
        // every token span gets the size of the block: the global "* { font-size }" rule would fix them at 14px
        <div dir="ltr" className="my-3 overflow-hidden rounded-lg text-[0.9em] [&_*]:[font-size:inherit]">
            <div className="flex items-center justify-between gap-2 bg-[#21222c] px-3 py-1 text-[0.8em] text-neutral-300">
                <span className="font-mono lowercase">{language === "text" ? "" : language}</span>
                <button
                    type="button"
                    onClick={copy}
                    className="flex items-center gap-1 rounded bg-transparent px-1.5 py-0.5 text-neutral-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                    aria-label={t(copied ? "code_copied" : "code_copy")}
                >
                    {copied ? <RiCheckLine aria-hidden /> : <RiFileCopyLine aria-hidden />}
                    <span>{t(copied ? "code_copied" : "code_copy")}</span>
                </button>
            </div>
            <SyntaxHighlighter
                style={dracula}
                language={language}
                PreTag="div"
                customStyle={{ margin: 0, borderRadius: 0, fontSize: "inherit", padding: "0.85em 1em" }}
            >
                {code}
            </SyntaxHighlighter>
        </div>
    );
}

/** Text blocks find their own direction: an Arabic paragraph in an English article reads right to left. */
const auto = (Tag: "p" | "li" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "blockquote") =>
    function AutoDirection({ children }: { children?: ReactNode }) {
        return <Tag dir="auto">{children}</Tag>;
    };

const BASE: Components = {
    // the code component draws the whole block (react-markdown would wrap it in a second <pre>)
    pre: ({ children }) => <>{children}</>,
    code({ className, children }) {
        const text = String(children ?? "");
        const language = /language-([\w+#-]+)/.exec(className || "")?.[1];
        // a block has a language, or several lines (a fence without a language)
        if (language || text.includes("\n")) return <CodeBlock language={language ?? "text"} code={text.replace(/\n$/, "")} />;
        return <code className={className}>{children}</code>;
    },
    // links to other sites open in a new tab
    a({ href, children }) {
        const external = !!href && /^https?:\/\//.test(href);
        return (
            <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {children}
            </a>
        );
    },
};

/** Without a known language every block finds its own direction from its text. */
const AUTO_DIRECTION: Components = {
    ...BASE,
    p: auto("p"), li: auto("li"), blockquote: auto("blockquote"),
    h1: auto("h1"), h2: auto("h2"), h3: auto("h3"), h4: auto("h4"), h5: auto("h5"), h6: auto("h6"),
};

/**
 * Markdown with highlighted code blocks (language, copy button); inline `code` stays a plain <code>. Style it from the parent.
 * `autoDirection` (default): each paragraph / heading / item takes the direction of its own text.
 * Pass `false` when the parent sets the direction of the content's language (an article with `language`):
 * then an Arabic paragraph that starts with an English word still reads right to left.
 */
export function MarkdownRenderer({ content, autoDirection = true }: { content: string; autoDirection?: boolean }) {
    // GitHub markdown: tables, ~~strikethrough~~, task lists (- [x]) and plain links
    return <ReactMarkdown remarkPlugins={[remarkGfm]} components={autoDirection ? AUTO_DIRECTION : BASE}>{content}</ReactMarkdown>;
}
