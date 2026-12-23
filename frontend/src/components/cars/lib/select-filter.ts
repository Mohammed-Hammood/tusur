/** Value of the select option that stands for "no limit". */
export const SELECT_ALL = "all"

/** Value of the option shown when a shared link or saved filters hold several values, which a select cannot pick itself. */
export const SELECT_MULTIPLE = "__multiple__"

/** What a select shows for the values a list filter holds: none, the one value, or the "several" option. */
export function selectValue(selected: readonly string[]): string {
    if (selected.length === 0) return SELECT_ALL
    return selected.length === 1 ? (selected[0] ?? SELECT_ALL) : SELECT_MULTIPLE
}

/** The values a list filter gets when the select changes. The "several" option is not pickable, so it never arrives here. */
export function selectionFromValue(value: string): string[] {
    return value === SELECT_ALL || value === SELECT_MULTIPLE ? [] : [value]
}
