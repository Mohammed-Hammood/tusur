"use client"
import { AppHeading } from "@/components/shared/app-heading";
import { useEffect, useRef } from "react"
import { useTranslation } from "react-i18next"
import { useCalculator, type CalculatorT } from "@/components/calculator/hooks"
import { CalculatorDisplay, CalculatorHistory, CalculatorKeypad } from "@/components/calculator"
import { PathBar } from "@/components/shared/path-bar"
import { Skeleton, Tabs, TabsList, TabsTrigger } from "@/components/shared/shadcn-ui"
import type { CalculatorModeT } from "@/shared/types";
import { CollapsibleSideCard, SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"

/** Physical key -> id of the on-screen key (data-calc-key), to make it flash. */
const KEY_IDS: Record<string, string> = {
    "+": "plus", "-": "minus", "*": "multiply", x: "multiply", X: "multiply", "/": "divide", "^": "power",
    "%": "percent", "!": "factorial", "(": "open", ")": "close", ".": "dot", ",": "dot",
    Enter: "equals", "=": "equals", Backspace: "backspace", Escape: "ac", Delete: "ac", p: "pi", P: "pi",
}

/** The on-screen key of a physical key presses in: the visitor sees what the keyboard did. */
const flashKey = (key: string) => {
    const id = /^[0-9]$/.test(key) ? key : KEY_IDS[key]
    if (!id) return
    document.querySelector<HTMLElement>(`[data-calc-key="${id}"]`)?.animate([{ transform: "scale(0.92)", filter: "brightness(0.9)" }, { transform: "scale(1)", filter: "none" }], { duration: 160, easing: "ease-out" })
}

/** Physical keyboard -> calculator. Returns true when the key was used. */
const handleKey = (c: CalculatorT, key: string): boolean => {
    if (/^[0-9]$/.test(key)) c.inputDigit(key)
    else if (key === "." || key === ",") c.inputDot()
    else if ("+-*/^".includes(key)) c.inputOperator(key)
    else if (key === "x" || key === "X") c.inputOperator("*")
    else if (key === "%" || key === "!") c.inputPostfix(key)
    else if (key === "(") c.openBracket()
    else if (key === ")") c.closeBracket()
    else if (key === "Enter" || key === "=") c.equals()
    else if (key === "Backspace") c.backspace()
    else if (key === "Escape" || key === "Delete") c.clearAll()
    else if (key === "p" || key === "P") c.inputConstant("pi")
    else return false
    return true
}

export default function CalculatorPage() {
    const { t } = useTranslation()
    const calculator = useCalculator()
    const { ready, mode, setMode } = calculator

    // one listener for the whole life of the page, always calling the latest handlers
    const latest = useRef(calculator)
    useEffect(() => {
        latest.current = calculator
    })

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.ctrlKey || e.metaKey || e.altKey) return
            const target = e.target as HTMLElement | null
            if (target?.closest("input, textarea, select, [contenteditable='true']")) return
            // Enter/Space on a focused button already clicks it
            if (target?.closest("button") && (e.key === "Enter" || e.key === " ")) return
            if (handleKey(latest.current, e.key)) {
                e.preventDefault()
                flashKey(e.key)
            }
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [])

    return (
        <main className="flex flex-col gap-2.5">
            {/* the app crumb is already "Calculator": no extra crumb */}
            <PathBar />

            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="calculator">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                    </SideCard>

                    <CollapsibleSideCard title={t("mode_label")} label={t("mode_label")}>
                        <Tabs value={mode} onValueChange={value => setMode(value as CalculatorModeT)}>
                            <TabsList className="grid w-full grid-cols-2" aria-label={t("mode_label")}>
                                <TabsTrigger value="standard" className="w-full">{t("mode_standard")}</TabsTrigger>
                                <TabsTrigger value="scientific" className="w-full">{t("mode_scientific")}</TabsTrigger>
                            </TabsList>
                        </Tabs>
                    </CollapsibleSideCard>

                    {ready ? <CalculatorHistory calculator={calculator} /> : <Skeleton className="h-48 w-full" />}
                </SideColumn>

                {/* centered in the main column; wider in scientific mode (5 keys a row) */}
                <section className={`mx-auto flex w-full min-w-0 flex-col gap-3 ${mode === "scientific" ? "max-w-2xl" : "max-w-xl"}`}>
                    <div className="flex flex-col gap-4 rounded-2xl border border-solid border-border bg-card p-4 text-card-foreground shadow-xs sm:p-5">
                        <CalculatorDisplay {...calculator} />
                        <CalculatorKeypad calculator={calculator} />
                    </div>

                    <p className="text-center text-xs text-muted-foreground">{t("keyboard_hint")}</p>
                </section>
            </SideLayout>
        </main>
    )
}
