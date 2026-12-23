"use client"
import { useTranslation } from "react-i18next"
import { RiDeleteBinLine, RiCalculatorLine, RiShuffleLine } from "react-icons/ri"
import { DETERMINANT_SIZES, type DeterminantT } from "@/components/determinant/hooks"
import {
    Button,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"

type Props = { determinant: DeterminantT }

/**
 * Side settings of the determinant page (same card as the books side filters):
 * the size of the matrix and the actions on it.
 */
export function DeterminantSettings({ determinant: d }: Props) {
    const { t } = useTranslation()
    const trigger = "w-full border border-solid border-input"

    return (
        <CollapsibleSideCard title={t("settings_title")} label={t("settings_title")}>
        <form
            onSubmit={e => { e.preventDefault(); d.calculate() }}
            className="flex flex-col gap-4"
            aria-label={t("settings_title")}
        >

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="determinant-size">{t("size_label")}</Label>
                <Select value={String(d.size)} onValueChange={value => d.setSize(Number(value))} disabled={!d.ready}>
                    <SelectTrigger id="determinant-size" className={trigger}>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {DETERMINANT_SIZES.map(n => (
                            <SelectItem key={n} value={String(n)}>{t("matrix_size", { size: n })}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">{t("size_hint")}</p>
            </div>

            <div className="flex gap-2">
                <Button type="submit" className="flex-1 gap-1.5" disabled={!d.ready}>
                    <RiCalculatorLine aria-hidden /> {t("calculate")}
                </Button>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <Button type="button" variant="secondary" className="gap-1.5" onClick={d.fillRandom} disabled={!d.ready}>
                    <RiShuffleLine aria-hidden /> {t("random")}
                </Button>
                <Button type="button" variant="secondary" className="gap-1.5" onClick={d.clear} disabled={!d.ready}>
                    <RiDeleteBinLine aria-hidden /> {t("clear")}
                </Button>
            </div>
        </form>
        </CollapsibleSideCard>
    )
}
