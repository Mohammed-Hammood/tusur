/**
 * Looks of rendered markdown (MarkdownRenderer): headings, lists, quotes, tables, task lists, inline code...
 * Set `--article-font-size` (and optionally `--article-line-height`) on the element. Used by the articles and
 * the markdown editor.
 */
export const MARKDOWN_CONTENT_CLASSES = [
    "text-(length:--article-font-size) max-[900px]:text-[calc(var(--article-font-size)-2px)]",
    "**:[font-size:inherit] leading-(--article-line-height,1.75) wrap-break-word",
    "[&_h1]:mb-3 [&_h1]:mt-6 [&_h1]:font-bold [&_h1]:leading-tight [&_h1]:text-[1.75em]!",
    "[&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:font-bold [&_h2]:leading-tight [&_h2]:text-[1.5em]!",
    "[&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:font-semibold [&_h3]:leading-snug [&_h3]:text-[1.3em]!",
    "[&_h4]:mb-2 [&_h4]:mt-4 [&_h4]:font-semibold [&_h4]:text-[1.15em]! [&_h5]:font-semibold [&_h6]:font-semibold",
    "[&>div>*:first-child]:mt-0",
    "[&_p]:my-3 [&_strong]:font-bold [&_em]:italic",
    "[&_a]:text-blue-700 [&_a]:underline [&_a]:underline-offset-2 [&_a]:hover:opacity-80",
    "[&_ul]:my-3 [&_ul]:list-disc [&_ul]:ps-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:ps-6 [&_li]:my-1 [&_li>ul]:my-1 [&_li>ol]:my-1",
    "[&_blockquote]:my-4 [&_blockquote]:rounded-e-md [&_blockquote]:border-0 [&_blockquote]:border-s-4 [&_blockquote]:border-solid [&_blockquote]:border-[color-mix(in_srgb,currentColor_30%,transparent)] [&_blockquote]:bg-black/5 [&_blockquote]:py-1 [&_blockquote]:pe-3 [&_blockquote]:ps-4 [&_blockquote]:italic",
    "[&_img]:mx-auto [&_img]:my-4 [&_img]:h-auto [&_img]:max-w-full [&_img]:cursor-zoom-in [&_img]:rounded-md",
    // a thin line in the text color (the reset removed its border)
    "[&_hr]:my-6 [&_hr]:h-px [&_hr]:border-0 [&_hr]:bg-current [&_hr]:opacity-20",
    "[&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-black/10 [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.88em]!",
    // GitHub markdown (remark-gfm): task lists and strikethrough
    "[&_.contains-task-list]:list-none [&_.contains-task-list]:ps-1 [&_input[type=checkbox]]:me-2 [&_input[type=checkbox]]:align-middle [&_del]:line-through",
    "[&_table]:my-4 [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto [&_table]:border-collapse",
    "[&_th]:border [&_th]:border-solid [&_th]:border-[color-mix(in_srgb,currentColor_20%,transparent)] [&_th]:bg-black/5 [&_th]:px-2 [&_th]:py-1 [&_td]:border [&_td]:border-solid [&_td]:border-[color-mix(in_srgb,currentColor_20%,transparent)] [&_td]:px-2 [&_td]:py-1",
].join(" ")
