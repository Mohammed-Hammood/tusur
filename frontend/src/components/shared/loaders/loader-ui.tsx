"use client";
import { cn } from "@/shared/lib";

type LoaderPropsT = {
    /** Diameter of the spinner in px. Half of it on screens narrower than 750px (see `responsive`). */
    size?: number;
    /** Keep the same size on small screens. */
    responsive?: boolean;
    borderWidth?: number;
    /** Any CSS color of the ring. */
    borderColor?: string;
    /** Any CSS color of the moving part of the ring. */
    topBorderColor?: string;
    backgroundColor?: string;
    /** "fixed" covers the top of the screen, "relative" stays in the flow of the page. */
    position?: "fixed" | "relative";
    /** Any CSS height of the area around the spinner. */
    height?: string;
    /** In px. */
    minHeight?: number;
    margin?: string;
    borderRadius?: string;
    zIndex?: number;
    justifyContent?: string;
    /** Name of the spinner for screen readers. */
    label?: string;
};

const DEFAULT_SIZE = 50;

/** A spinner centered in its area. The values that are free CSS (colors, sizes) are passed as inline styles. */
export function Loader({
    size = DEFAULT_SIZE,
    responsive = true,
    borderWidth = 2,
    borderColor = "blue",
    topBorderColor = "white",
    backgroundColor = "inherit",
    position = "relative",
    height = "80%",
    minHeight,
    margin = "0",
    borderRadius = "0px",
    zIndex,
    justifyContent = "center",
    label,
}: LoaderPropsT): JSX.Element {
    return (
        <div
            style={{ backgroundColor, height, minHeight, margin, borderRadius, zIndex, justifyContent }}
            className={cn(
                "flex w-full cursor-wait items-center",
                position === "fixed" ? "fixed end-0 top-0" : "relative"
            )}
        >
            <span
                role="status"
                aria-label={label}
                style={
                    {
                        "--loader-size": `${size}px`,
                        "--loader-size-small": `${responsive ? size / 2 : size}px`,
                        borderWidth,
                        borderStyle: "solid",
                        borderColor,
                        borderTopColor: topBorderColor,
                    } as React.CSSProperties
                }
                className={cn(
                    "animate-spin rounded-full",
                    "size-[var(--loader-size-small)]",
                    "min-[750px]:size-[var(--loader-size)]"
                )}
            />
        </div>
    );
}
