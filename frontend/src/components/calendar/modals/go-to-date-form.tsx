"use client"
import { useState, type FormEvent } from "react"
import { useTranslation } from "react-i18next"
import {
    Button,
    Input,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/shared/shadcn-ui"
import { CALENDAR_MAX_YEAR, CALENDAR_MIN_YEAR, HIJRI_MAX_YEAR, HIJRI_MIN_YEAR } from "../constants"
import { useDisplayOffset } from "../hooks"
import { dayFromKey, dayKey, hijriOnDate, hijriToDate, yearOfKey } from "../lib"
import { useCalendarViewStore } from "../store"

type CalendarKindT = "gregorian" | "hijri"

const HIJRI_MONTHS = Array.from({ length: 12 }, (_, index) => String(index + 1))

/** Starts on the selected day, in both calendars. */
export function GoToDateForm({ onDone }: { onDone: () => void }) {
    const { t, i18n } = useTranslation("calendar")
    const offset = useDisplayOffset()
    const selectedKey = useCalendarViewStore((state) => state.selectedKey)
    const goToKey = useCalendarViewStore((state) => state.goToKey)

    const [kind, setKind] = useState<CalendarKindT>("gregorian")
    const [gregorian, setGregorian] = useState(selectedKey)
    const [hijri, setHijri] = useState(() => {
        const { day, month, year } = hijriOnDate(dayFromKey(selectedKey), offset)
        return { day: String(day), month: String(month), year: String(year) }
    })
    const [isInvalid, setInvalid] = useState(false)

    const writtenKey = (): string => {
        if (kind === "gregorian") return gregorian
        const date = hijriToDate({ day: Number(hijri.day), month: Number(hijri.month), year: Number(hijri.year) }, offset)
        return date ? dayKey(date) : ""
    }

    const submit = (event: FormEvent) => {
        event.preventDefault()
        const key = writtenKey()
        const year = yearOfKey(key)
        if (!key || year < CALENDAR_MIN_YEAR || year > CALENDAR_MAX_YEAR) {
            setInvalid(true)
            return
        }
        goToKey(key)
        onDone()
    }

    return (
        <form onSubmit={submit} onChange={() => setInvalid(false)} className="flex flex-col gap-4 p-4">
            <Tabs dir={i18n.dir()} value={kind} onValueChange={(value) => { setKind(value as CalendarKindT); setInvalid(false) }}>
                <TabsList aria-label={t("go_to_date_title")} className="grid w-full grid-cols-2">
                    <TabsTrigger value="gregorian">{t("go_to_gregorian")}</TabsTrigger>
                    <TabsTrigger value="hijri">{t("go_to_hijri")}</TabsTrigger>
                </TabsList>

                <TabsContent value="gregorian">
                    <Input
                        type="date"
                        required
                        value={gregorian}
                        min={`${CALENDAR_MIN_YEAR}-01-01`}
                        max={`${CALENDAR_MAX_YEAR}-12-31`}
                        onChange={(event) => setGregorian(event.target.value)}
                        aria-label={t("go_to_gregorian")}
                    />
                </TabsContent>

                <TabsContent value="hijri" className="grid grid-cols-[1fr_2fr_1fr] gap-2">
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="hijri-day">{t("field_day")}</Label>
                        <Input id="hijri-day" type="number" required min={1} max={30} value={hijri.day} onChange={(event) => setHijri({ ...hijri, day: event.target.value })} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="hijri-month">{t("field_month")}</Label>
                        <Select value={hijri.month} onValueChange={(month) => { setHijri({ ...hijri, month }); setInvalid(false) }}>
                            <SelectTrigger id="hijri-month" className="w-full border border-solid border-input">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {HIJRI_MONTHS.map((month) => <SelectItem key={month} value={month}>{t(`hijri_month_${month}`)}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="hijri-year">{t("field_year")}</Label>
                        <Input id="hijri-year" type="number" required min={HIJRI_MIN_YEAR} max={HIJRI_MAX_YEAR} value={hijri.year} onChange={(event) => setHijri({ ...hijri, year: event.target.value })} />
                    </div>
                </TabsContent>
            </Tabs>

            {isInvalid && <p role="alert" className="text-sm text-destructive">{t("invalid_date")}</p>}

            <div className="flex flex-wrap gap-2">
                <Button type="submit">{t("action_go")}</Button>
                <Button type="button" variant="outline" onClick={onDone}>{t("cancel")}</Button>
            </div>
        </form>
    )
}
