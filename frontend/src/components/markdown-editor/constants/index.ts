/** The document the markdown editor opens with (and "Reset" brings back). English in every language. */
export const MARKDOWN_EDITOR_SAMPLE = `# Welcome

Type on the left, see the result on the right.

## Text

**Bold**, *italic*, ~~strikethrough~~, \`inline code\` and a [link](https://example.com).

## Lists

- Apples
- Pears
  - A nested item

1. First
2. Second

- [x] Done
- [ ] To do

## Quote and code

> Markdown is plain text that formats nicely.

\`\`\`ts
const greet = (name: string) => \`Hello, \${name}\`
\`\`\`

## Table

| Feature | Status |
| ------- | ------ |
| Preview | Ready  |
| Export  | Ready  |

----
## Image
![](/images/default-avatar.svg)
`

/** Documents kept on the device. */
export const MARKDOWN_EDITOR_DOCUMENTS_LIMIT = 50
/** A document title is cut to this length. */
export const MARKDOWN_EDITOR_TITLE_MAX = 80
/** Limits of the editor's share of the editor/preview split, in percent. */
export const MARKDOWN_EDITOR_SPLIT_MIN = 20
export const MARKDOWN_EDITOR_SPLIT_MAX = 80

/** A file opened in the editor can be this big at most. */
export const MARKDOWN_EDITOR_MAX_FILE_BYTES = 2 * 1024 * 1024
