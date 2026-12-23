"use client";

import { useTranslation } from "react-i18next";
import { RiAlertLine, RiEraserLine } from "react-icons/ri";
import { Button } from "@/components/shared/shadcn-ui";
import { QR_MIN_CONTRAST } from "../constants";
import { useQrImage } from "../hooks/use-qr-image";
import { buildPayload, contrastRatio, isInverted } from "../lib";
import { useQrStudioStore } from "../store/qr-studio-store";
import { QrForm } from "./qr-form-ui";
import { QrPreview } from "./qr-preview-ui";

/** The "Create" tab: the form next to the code. */
export function QrGenerator() {
    const { t } = useTranslation("qr-studio");
    const kind = useQrStudioStore((s) => s.kind);
    const fields = useQrStudioStore((s) => s.fields);
    const style = useQrStudioStore((s) => s.style);
    const clearFields = useQrStudioStore((s) => s.clearFields);
    const addHistory = useQrStudioStore((s) => s.addHistory);
    const payload = buildPayload(kind, fields);
    const { png, error } = useQrImage(payload, style);
    const lowContrast = contrastRatio(style.dark, style.light) < QR_MIN_CONTRAST || isInverted(style.dark, style.light);

    return (
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
            <div className="flex flex-col gap-4">
                <QrForm />
                <Button type="button" variant="outline" size="sm" className="gap-2 self-start" onClick={clearFields}>
                    <RiEraserLine aria-hidden className="size-4" />{t("clear_form")}
                </Button>
            </div>
            <div className="flex flex-col gap-3">
                <QrPreview payload={payload} png={png} error={error} style={style} onUse={() => addHistory({ source: "created", kind, text: payload })} />
                {lowContrast && (
                    <p role="status" className="flex items-start gap-2 text-sm text-destructive">
                        <RiAlertLine aria-hidden className="mt-0.5 size-4 shrink-0" />{t("low_contrast_warning")}
                    </p>
                )}
            </div>
        </div>
    );
}
