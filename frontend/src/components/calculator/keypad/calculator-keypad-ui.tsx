"use client"
import { useTranslation } from "react-i18next"
import { RiDeleteBack2Line } from "react-icons/ri"
import { type CalculatorT } from "../hooks"
import { cn } from "@/shared/lib";

type Props = { calculator: CalculatorT }

type Key = {
    id: string
    label: React.ReactNode
    title?: string
    onClick: () => void
    tone?: "number" | "operator" | "function" | "equals" | "danger"
    className?: string
}

/** Colors of the keys: theme tokens only, so the calculator follows the site colors / ready themes. */
const TONES: Record<NonNullable<Key["tone"]>, string> = {
    number: "bg-card text-card-foreground hover:bg-accent text-xl",
    operator: "bg-secondary text-secondary-foreground hover:bg-secondary/70 text-xl",
    function: "bg-muted text-foreground hover:bg-muted/60 text-sm",
    equals: "bg-primary text-primary-foreground hover:bg-primary/90 text-2xl",
    danger: "bg-destructive/10 text-destructive hover:bg-destructive/20 text-base font-semibold",
}

/**
 * One key. A plain <button> with every style explicit: the global `button` rule of globals.css
 * (grey background, fit-content width) and the `* { border: none }` reset must not reach the keys.
 * `data-calc-key`: the physical keyboard makes the matching key flash (calculator page).
 */
function KeyButton({ item }: { item: Key }) {
    return (
        <button
            type="button"
            title={item.title}
            aria-label={item.title}
            data-calc-key={item.id}
            onClick={item.onClick}
            className={cn(
                "flex h-12 w-full select-none items-center justify-center rounded-xl border border-solid border-border px-1 font-medium shadow-xs",
                "transition-[background-color,transform] active:scale-95",
                "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 sm:h-14",
                TONES[item.tone ?? "number"],
                item.className,
            )}
        >
            {item.label}
        </button>
    )
}

/** Keys of the calculator: memory, (scientific block), and the standard keypad. */
export function CalculatorKeypad({ calculator: c }: Props) {
    const { t } = useTranslation()

    const fn = (name: string, label = name, title?: string): Key =>
        ({ id: name, label, title, tone: "function", onClick: () => c.inputFunction(name) })

    const scientific: Key[] = [
        fn("sin"), fn("cos"), fn("tan"), fn("ln"), fn("log"),
        fn("asin", "sin⁻¹"), fn("acos", "cos⁻¹"), fn("atan", "tan⁻¹"), fn("exp", "eˣ"), fn("abs"),
        fn("sqrt", "√", t("square_root")), fn("cbrt", "∛", t("cube_root")),
        { id: "square", label: "x²", title: t("square"), tone: "function", onClick: () => { c.inputOperator("^"); c.inputDigit("2") } },
        { id: "power", label: "xʸ", title: t("power"), tone: "function", onClick: () => c.inputOperator("^") },
        { id: "factorial", label: "n!", title: t("factorial"), tone: "function", onClick: () => c.inputPostfix("!") },
        { id: "pi", label: "π", title: t("pi"), tone: "function", onClick: () => c.inputConstant("pi") },
        { id: "e", label: "e", title: t("euler"), tone: "function", onClick: () => c.inputConstant("e") },
        { id: "deg", label: t(c.angle === "deg" ? "angle_degrees_short" : "angle_radians_short"), title: t("angle_toggle"), tone: "function", onClick: () => c.setAngle(c.angle === "deg" ? "rad" : "deg") },
        { id: "sci-open", label: "(", tone: "function", onClick: c.openBracket },
        { id: "sci-close", label: ")", tone: "function", onClick: c.closeBracket },
    ]

    const digit = (d: string): Key => ({ id: d, label: d, onClick: () => c.inputDigit(d) })
    const op = (id: string, label: string, symbol: string): Key =>
        ({ id, label, tone: "operator", onClick: () => c.inputOperator(symbol) })

    const standard: Key[] = [
        { id: "mc", label: "MC", title: t("memory_clear"), tone: "function", onClick: c.memoryClear },
        { id: "mr", label: "MR", title: t("memory_recall"), tone: "function", onClick: c.memoryRecall },
        { id: "m-plus", label: "M+", title: t("memory_add"), tone: "function", onClick: () => c.memoryAdd(1) },
        { id: "m-minus", label: "M−", title: t("memory_subtract"), tone: "function", onClick: () => c.memoryAdd(-1) },

        { id: "ac", label: "AC", title: t("all_clear"), tone: "danger", onClick: c.clearAll },
        { id: "open", label: "(", tone: "operator", onClick: c.openBracket },
        { id: "close", label: ")", tone: "operator", onClick: c.closeBracket },
        { id: "backspace", label: <RiDeleteBack2Line aria-hidden />, title: t("backspace"), tone: "operator", onClick: c.backspace },

        digit("7"), digit("8"), digit("9"), op("divide", "÷", "/"),
        digit("4"), digit("5"), digit("6"), op("multiply", "×", "*"),
        digit("1"), digit("2"), digit("3"), op("minus", "−", "-"),
        { id: "sign", label: "±", title: t("toggle_sign"), tone: "operator", onClick: c.toggleSign },
        digit("0"),
        { id: "dot", label: ".", onClick: c.inputDot },
        op("plus", "+", "+"),

        { id: "percent", label: "%", title: t("percent"), tone: "operator", onClick: () => c.inputPostfix("%") },
        { id: "equals", label: "=", title: t("equals"), tone: "equals", className: "col-span-3", onClick: c.equals },
    ]

    return (
        // a calculator keeps the same key layout in every language (7 8 9 from the left, operators on the right)
        <div dir="ltr" className="flex flex-col gap-3">
            {c.mode === "scientific" && (
                <div className="grid grid-cols-5 gap-1.5 border-solid border-border pb-3 [border-width:0_0_1px_0] sm:gap-2" role="group" aria-label={t("mode_scientific")}>
                    {scientific.map(item => <KeyButton key={item.id} item={item} />)}
                </div>
            )}
            <div className="grid grid-cols-4 gap-1.5 sm:gap-2" role="group" aria-label={t("mode_standard")}>
                {standard.map(item => <KeyButton key={item.id} item={item} />)}
            </div>
        </div>
    )
}
