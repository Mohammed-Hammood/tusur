// Types used only by the calculator mini-app.
import type { CalculatorModeT, CalculatorAngleT } from "@/shared/types"

export type CalculatorHistoryItemT = {
    id: string;
    expression: string;
    result: string;
    mode: CalculatorModeT;
    /** ISO date of the calculation. */
    created: string;
}

/** What is saved on this device (under `wot:calculator`). */
export type CalculatorStorageTypes = {
    history: CalculatorHistoryItemT[];
    memory: string;
    settings: {
        mode: CalculatorModeT;
        angle: CalculatorAngleT;
    }
}
