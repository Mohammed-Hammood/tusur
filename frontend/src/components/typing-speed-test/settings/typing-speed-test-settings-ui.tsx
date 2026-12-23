"use client"
import { useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { RiRestartLine } from "react-icons/ri"
import { type TypingSpeedTestT } from "../hooks"
import { TypingLanguageFlag } from "../language-flag"
import {
    Button,
    Label,
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
    Slider,
    Switch,
    Textarea,
} from "@/components/shared/shadcn-ui"
import { TYPING_BACKGROUND_COLORS, TYPING_FONT_COLORS, TYPING_FONT_SIZE, TYPING_LANGUAGES, TYPING_LEVELS, TYPING_MAX_WIDTH, TYPING_MINUTES, TYPING_TEXT_LINES, TYPING_TEXT_TYPES, TYPING_TYPES_WITHOUT_LEVEL, TYPING_WORDS } from "../constants"
import type { TypingSpeedTestSettingsT } from "../types"
import { TYPING_CUSTOM_TEXT_MAX } from "../constants"
import { CollapsibleSideCard } from "@/components/shared/side-card"

type Props = { test: TypingSpeedTestT }

/** On / off options of the test. */
const OPTIONS = ["stopOnError", "noBackspace", "countdown", "showKeyboard"] as const

// Setting names are persisted (camelCase); translation keys are snake_case.
const OPTION_KEYS: Record<(typeof OPTIONS)[number], string> = {
    stopOnError: "option_stop_on_error",
    noBackspace: "option_no_backspace",
    countdown: "option_countdown",
    showKeyboard: "option_show_keyboard",
}

/** The visitor's own practice text, saved on the device ("custom" text type). */
function CustomTextField({ test }: Props) {
    const { t } = useTranslation()
    const [text, setText] = useState(test.customText)
    const saved = text.trim() === test.customText.trim()
    return (
        <div className="flex flex-col gap-1.5">
            <Label htmlFor="typing-custom-text">{t("custom_text_label")}</Label>
            <Textarea
                id="typing-custom-text"
                value={text}
                onChange={e => setText(e.target.value)}
                maxLength={TYPING_CUSTOM_TEXT_MAX}
                rows={5}
                dir="auto"
                placeholder={t("custom_text_placeholder")}
                className="border border-solid border-input"
            />
            <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground tabular-nums" dir="ltr">{text.length}/{TYPING_CUSTOM_TEXT_MAX}</span>
                <Button type="button" size="sm" disabled={saved || !text.trim()} onClick={() => test.setCustomText(text)}>
                    {t(saved && text.trim() ? "custom_text_saved" : "custom_text_save")}
                </Button>
            </div>
        </div>
    )
}

/**
 * Side settings of the typing speed test (same card as the books side filters).
 * Every change is applied and saved at once: the language, the text type and the level load other texts,
 * the time starts a new test, the rest only changes how the text looks.
 */
export function TypingSpeedTestSettings({ test }: Props) {
    const { t, i18n } = useTranslation()
    // the lists open outside the page (a portal): they take the direction of the interface from here
    const dir = i18n.dir(i18n.language)
    const { settings, updateSettings, ready } = test
    const form = useRef<HTMLFormElement>(null)
    const trigger = "w-full border border-solid border-input"

    // A control that keeps the focus would swallow the keys of the test: give the focus back to the page.
    const release = () => setTimeout(() => {
        const active = document.activeElement as HTMLElement | null
        if (active && form.current?.contains(active)) active.blur()
    }, 100)

    const change = (patch: Partial<TypingSpeedTestSettingsT>) => {
        updateSettings(patch)
        release()
    }

    const color = (value: string) => (
        <span className="flex items-center gap-2">
            <span className="size-3 shrink-0 rounded-full border" style={{ backgroundColor: value }} aria-hidden />
            {t(`color_${value}`)}
        </span>
    )

    const slider = (
        id: string,
        label: string,
        value: number,
        range: { min: number; max: number; step: number },
        onChange: (value: number) => void,
        unit = ""
    ) => (
        <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
                <Label htmlFor={id}>{label}</Label>
                <span className="text-xs text-muted-foreground" dir="ltr">{value}{unit}</span>
            </div>
            <Slider
                id={id}
                aria-label={label}
                min={range.min}
                max={range.max}
                step={range.step}
                value={[value]}
                disabled={!ready}
                onValueChange={([next]) => onChange(next)}
                onValueCommit={release}
            />
        </div>
    )

    return (
        <CollapsibleSideCard title={t("settings_title")} label={t("settings_title")}>
        <form ref={form} onSubmit={e => e.preventDefault()} className="flex flex-col gap-4" aria-label={t("settings_title")}>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="typing-language">{t("language_label")}</Label>
                <Select dir={dir} disabled={!ready} value={settings.language} onValueChange={language => change({ language: language as TypingSpeedTestSettingsT["language"] })}>
                    <SelectTrigger id="typing-language" className={trigger}><SelectValue /></SelectTrigger>
                    <SelectContent>
                        {TYPING_LANGUAGES.map(language => (
                            <SelectItem key={language} value={language}>
                                <span className="flex items-center gap-2">
                                    <TypingLanguageFlag language={language} />
                                    {t(`language_${language}`)}
                                </span>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="typing-text-type">{t("text_type_label")}</Label>
                    <Select dir={dir} disabled={!ready} value={settings.textType} onValueChange={textType => change({ textType: textType as TypingSpeedTestSettingsT["textType"] })}>
                        <SelectTrigger id="typing-text-type" className={trigger}><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {TYPING_TEXT_TYPES.map(type => <SelectItem key={type} value={type}>{t(`text_type_${type}`)}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="typing-level">{t("level_label")}</Label>
                    <Select dir={dir} disabled={!ready || TYPING_TYPES_WITHOUT_LEVEL.includes(settings.textType)} value={String(settings.level)} onValueChange={level => change({ level: Number(level) })}>
                        <SelectTrigger id="typing-level" className={trigger}><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {TYPING_LEVELS.map(level => <SelectItem key={level} value={String(level)}>{t(`level_${level}`)}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {settings.textType === "custom" && <CustomTextField test={test} />}

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="typing-time">{t("length_label")}</Label>
                <Select
                    dir={dir}
                    disabled={!ready}
                    value={settings.mode === "time" ? `time:${settings.minutes}` : `words:${settings.words}`}
                    onValueChange={value => {
                        const [mode, amount] = value.split(":")
                        change(mode === "time" ? { mode: "time", minutes: Number(amount) } : { mode: "words", words: Number(amount) })
                    }}
                >
                    <SelectTrigger id="typing-time" className={trigger}><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectLabel>{t("length_time")}</SelectLabel>
                            {TYPING_MINUTES.map(minutes => <SelectItem key={minutes} value={`time:${minutes}`}>{t("minutes_option", { minutes })}</SelectItem>)}
                        </SelectGroup>
                        <SelectSeparator />
                        <SelectGroup>
                            <SelectLabel>{t("length_words")}</SelectLabel>
                            {TYPING_WORDS.map(words => <SelectItem key={words} value={`words:${words}`}>{t("words_option", { words })}</SelectItem>)}
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </div>

            <div className="border-t pt-3 text-sm font-medium">{t("options_title")}</div>
            <div className="flex flex-col gap-2.5">
                {OPTIONS.map(option => (
                    <div key={option} className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 flex-col">
                            <Label htmlFor={`typing-${option}`} className="cursor-pointer">{t(OPTION_KEYS[option])}</Label>
                            <span className="text-xs text-muted-foreground">{t(`${OPTION_KEYS[option]}_hint`)}</span>
                        </div>
                        <Switch
                            id={`typing-${option}`}
                            dir={dir}
                            disabled={!ready}
                            checked={settings[option]}
                            onCheckedChange={checked => change({ [option]: checked })}
                        />
                    </div>
                ))}
            </div>

            <div className="border-t pt-3 text-sm font-medium">{t("appearance_title")}</div>

            <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="typing-background">{t("background_label")}</Label>
                    <Select dir={dir} disabled={!ready} value={settings.backgroundColor} onValueChange={backgroundColor => change({ backgroundColor })}>
                        <SelectTrigger id="typing-background" className={trigger}><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {TYPING_BACKGROUND_COLORS.map(value => <SelectItem key={value} value={value}>{color(value)}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="typing-font-color">{t("font_color_label")}</Label>
                    <Select dir={dir} disabled={!ready} value={settings.fontColor} onValueChange={fontColor => change({ fontColor })}>
                        <SelectTrigger id="typing-font-color" className={trigger}><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {TYPING_FONT_COLORS.map(value => <SelectItem key={value} value={value}>{color(value)}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {slider("typing-font-size", t("font_size_label"), settings.fontSize, TYPING_FONT_SIZE, fontSize => updateSettings({ fontSize }), "px")}
            {slider("typing-text-lines", t("text_lines_label"), settings.textLines, TYPING_TEXT_LINES, textLines => updateSettings({ textLines }))}
            {slider("typing-width", t("width_label"), settings.maxWidth, TYPING_MAX_WIDTH, maxWidth => updateSettings({ maxWidth }), "px")}

            <Button type="button" variant="secondary" className="gap-1.5" disabled={!ready} onClick={() => { test.resetSettings(); release() }}>
                <RiRestartLine aria-hidden /> {t("reset_settings")}
            </Button>
        </form>
        </CollapsibleSideCard>
    )
}
