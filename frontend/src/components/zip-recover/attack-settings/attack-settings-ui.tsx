"use client";

import { useTranslation } from "react-i18next";
import {
    Button,
    Input,
    Label,
    Tabs,
    TabsList,
    TabsTrigger,
    Textarea,
} from "@/components/shared/shadcn-ui";
import { cn } from "@/shared/lib";
import { GROUP_ORDER } from "../constants";
import type { AttackConfig } from "../hooks";

type Props = {
    config: AttackConfig;
    disabled?: boolean;
};

/** Dictionary / brute-force / custom-chars settings, shown inside a collapsible side card. */
export function AttackSettings({ config, disabled }: Props) {
    const { t } = useTranslation("zip-recover");
    const {
        kind, setKind,
        words, setWords, wordCount,
        groups, toggleGroup,
        extraChars, setExtraChars,
        chosenChars, setChosenChars, customCharset,
        minLen, setMinLen, maxLen, setMaxLen,
        bruteCharset,
    } = config;

    const lengths = (
        <div className="flex gap-3">
            <div className="flex flex-1 flex-col gap-2">
                <Label htmlFor="zr-min">{t("min_length")}</Label>
                <Input
                    id="zr-min"
                    type="number"
                    min={1}
                    max={12}
                    value={minLen}
                    disabled={disabled}
                    onChange={(e) => setMinLen(Math.max(1, Number(e.target.value) || 1))}
                />
            </div>
            <div className="flex flex-1 flex-col gap-2">
                <Label htmlFor="zr-max">{t("max_length")}</Label>
                <Input
                    id="zr-max"
                    type="number"
                    min={1}
                    max={12}
                    value={maxLen}
                    disabled={disabled}
                    onChange={(e) => setMaxLen(Math.max(1, Number(e.target.value) || 1))}
                />
            </div>
        </div>
    );

    return (
        <div className="flex flex-col gap-4">
            <Tabs value={kind} onValueChange={(v) => setKind(v as typeof kind)}>
                <TabsList className="w-full">
                    <TabsTrigger className="flex-1" value="dictionary" disabled={disabled}>
                        {t("attack_dictionary")}
                    </TabsTrigger>
                    <TabsTrigger className="flex-1" value="bruteforce" disabled={disabled}>
                        {t("attack_bruteforce")}
                    </TabsTrigger>
                    <TabsTrigger className="flex-1" value="custom" disabled={disabled}>
                        {t("attack_custom")}
                    </TabsTrigger>
                </TabsList>
            </Tabs>

            {kind === "dictionary" && (
                <div className="flex flex-col gap-2">
                    <Label htmlFor="zr-wordlist">{t("wordlist_label")}</Label>
                    <Textarea
                        id="zr-wordlist"
                        value={words}
                        onChange={(e) => setWords(e.target.value)}
                        disabled={disabled}
                        spellCheck={false}
                        dir="ltr"
                        className="min-h-32 font-mono text-sm"
                    />
                    <p className="text-xs text-muted-foreground">{t("wordlist_hint", { count: wordCount })}</p>
                </div>
            )}

            {kind === "bruteforce" && (
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                        <Label>{t("charset_label")}</Label>
                        <div className="flex flex-wrap gap-2">
                            {GROUP_ORDER.map(({ key, label }) => (
                                <Button
                                    key={key}
                                    type="button"
                                    size="sm"
                                    variant={groups[key] ? "default" : "outline"}
                                    aria-pressed={groups[key]}
                                    disabled={disabled}
                                    onClick={() => toggleGroup(key)}
                                >
                                    {label}
                                </Button>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor="zr-extra">{t("custom_label")}</Label>
                        <Input
                            id="zr-extra"
                            value={extraChars}
                            onChange={(e) => setExtraChars(e.target.value)}
                            placeholder={t("custom_placeholder")}
                            disabled={disabled}
                            dir="ltr"
                            className="font-mono"
                        />
                    </div>

                    {lengths}

                    <p className={cn("text-xs", bruteCharset.length === 0 ? "text-destructive" : "text-muted-foreground")}>
                        {bruteCharset.length === 0 ? t("charset_empty") : t("charset_summary", { count: bruteCharset.length })}
                    </p>
                </div>
            )}

            {kind === "custom" && (
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="zr-chosen">{t("chosen_label")}</Label>
                        <Input
                            id="zr-chosen"
                            value={chosenChars}
                            onChange={(e) => setChosenChars(e.target.value)}
                            placeholder={t("chosen_placeholder")}
                            disabled={disabled}
                            dir="ltr"
                            className="font-mono"
                        />
                        <p className="text-xs text-muted-foreground">{t("chosen_hint")}</p>
                    </div>

                    {lengths}

                    <p className={cn("text-xs", customCharset.length === 0 ? "text-destructive" : "text-muted-foreground")}>
                        {customCharset.length === 0 ? t("chosen_empty") : t("charset_summary", { count: customCharset.length })}
                    </p>
                </div>
            )}
        </div>
    );
}
