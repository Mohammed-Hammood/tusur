"use client";
import { Fragment, memo } from "react";
import { useTranslation } from "react-i18next";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectSeparator,
    SelectTrigger,
} from "@/components/shared/shadcn-ui";
import { COLOR_FAMILIES, COLORS, findColor, type ColorT } from "./colors";
import { cn } from "@/shared/lib/cn";

type ColorFormatT = "hex" | "rgb" | "hsl";

type Props = {
    /** The chosen color, in any of the formats (a value outside the palette is shown as "Custom"). */
    value: string;
    /** Called with the chosen color in `format`. */
    onChange: (value: string) => void;
    /** Format of the value given to `onChange` (default "hex"). */
    format?: ColorFormatT;
    /** A part of the palette (default: every color). */
    colors?: ColorT[];
    id?: string;
    disabled?: boolean;
    className?: string;
    "aria-label"?: string;
};

/** A color swatch with a ring, so white stays visible on a white list. */
function Swatch({ color, className }: { color: string; className?: string }) {
    return <span aria-hidden className={cn("inline-block size-4 shrink-0 rounded-full ring-1 ring-black/15", className)} style={{ backgroundColor: color }} />;
}

/** One option: painted in its own color, with a readable text color, the translated name and the hex code. */
const ColorOption = memo(function ColorOption({ color, value, label }: { color: ColorT; value: string; label: string }) {
    return (
        <SelectItem
            value={value}
            textValue={label}
            className={cn(
                "my-px cursor-pointer rounded-md py-2 pe-2 ps-8 transition-[filter] focus:brightness-110 data-[state=checked]:font-semibold",
                // the item text is the last span: let it take the row, so the hex code sits at the end
                "[&>span:last-child]:flex-1",
                color.dark ? "text-white focus:text-white" : "text-black focus:text-black",
            )}
            style={{ backgroundColor: color.hex }}
        >
            <span className="flex w-full items-center justify-between gap-3">
                <span>{label}</span>
                <span dir="ltr" className="font-mono text-[10px] uppercase opacity-70">{color.hex}</span>
            </span>
        </SelectItem>
    );
});

/**
 * Color picker of the site: the common colors of `shared/constants/colors.ts`, grouped by family
 * (lighter .. darker), each option painted in its color with its translated name.
 * Names come from common.json (`color_<name>`, `color_family_<family>`).
 */
export function ColorSelect({ value, onChange, format = "hex", colors = COLORS, id, disabled, className, "aria-label": ariaLabel }: Props) {
    const { t, i18n } = useTranslation("common");
    const current = findColor(value);
    const known = current && colors.includes(current);
    // a saved color that is not in the list keeps its own value, so the trigger still shows it
    const selectValue = known ? current[format] : value;
    const label = (color: ColorT) => t(color.key, { ns: "common" });
    const families = COLOR_FAMILIES.map((family) => ({ family, items: colors.filter((c) => c.family === family) })).filter((g) => g.items.length);

    return (
        <Select dir={i18n.dir(i18n.language)} value={selectValue} onValueChange={onChange} disabled={disabled}>
            <SelectTrigger id={id} aria-label={ariaLabel} className={cn("w-full border border-solid border-input", className)}>
                {/* the trigger shows the swatch and the name (SelectValue would copy the painted option) */}
                {/* `!flex`: the trigger clamps its first span to one line (display: -webkit-box) */}
                <span className="!flex min-w-0 items-center gap-2">
                    {value ? <Swatch color={known ? current.hex : value} /> : null}
                    <span className="truncate">
                        {known ? label(current) : value ? t("color_custom") : t("color_select_placeholder")}
                    </span>
                    {value && !known && <span dir="ltr" className="font-mono text-[10px] text-muted-foreground">{value}</span>}
                </span>
            </SelectTrigger>
            <SelectContent className="z-[200] max-h-80 p-1">
                {!known && value && (
                    // the current custom color, so the list has an item for the value
                    <SelectItem value={value} className="hidden">{t("color_custom")}</SelectItem>
                )}
                {families.map(({ family, items }, i) => (
                    <Fragment key={family}>
                        {i > 0 && <SelectSeparator />}
                        <SelectGroup>
                            <SelectLabel className="px-2 py-1 text-xs font-semibold text-muted-foreground">{t(`color_family_${family}`)}</SelectLabel>
                            {items.map((color) => <ColorOption key={color.name} color={color} value={color[format]} label={label(color)} />)}
                        </SelectGroup>
                    </Fragment>
                ))}
            </SelectContent>
        </Select>
    );
}

