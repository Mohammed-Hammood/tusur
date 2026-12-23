"use client"
import { Suspense, useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { useTranslation } from "react-i18next"
import { RiDownloadLine, RiShareLine } from "react-icons/ri"
import { Button, Skeleton, Tabs, TabsList, TabsTrigger } from "@/components/shared/shadcn-ui"
import { drawShareImage, type ShareImageContentT, type ShareImageThemeT } from "@/shared/lib/share-image"

// Downloaded only when the modal opens. `loading` gives it its own Suspense boundary.
const ModalShell = dynamic(() => import("@/components/shared/modal-shell").then((m) => m.ModalShell), {
    loading: () => null,
})

const THEMES: ShareImageThemeT[] = ["light", "dark"]

type Props = {
    open: boolean
    onClose: () => void
    /** What the image shows, without its theme (chosen here). */
    content: ShareImageContentT
    /** The file's name, without ".png". */
    fileName: string
    /** The full address of the page it comes from, sent with the image when the device shares it. */
    url: string
    /** The title sent with the image when the device shares it. */
    shareTitle: string
}

type ImageStateT = { status: "drawing" } | { status: "error" } | { status: "ready"; file: File; preview: string; cut: boolean }

/**
 * A text (a hadith, a quote...) as an image: a preview, a light or dark theme, then the device's share sheet (phones)
 * or a download. Mount it only while it is open: it draws the image as it mounts.
 */
export function ShareImageModal({ open, onClose, content, fileName, url, shareTitle }: Props): JSX.Element | null {
    const { t } = useTranslation("common")
    const [theme, setTheme] = useState<ShareImageThemeT>("light")
    const [image, setImage] = useState<ImageStateT>({ status: "drawing" })

    // drawn when the modal opens and again for another theme; the old preview's address is released
    useEffect(() => {
        if (!open) return
        let cancelled = false
        let preview = ""
        drawShareImage({ ...content, theme })
            .then(({ blob, cut }) => {
                if (cancelled) return
                preview = URL.createObjectURL(blob)
                setImage({ status: "ready", file: new File([blob], `${fileName}.png`, { type: "image/png" }), preview, cut })
            })
            .catch(() => !cancelled && setImage({ status: "error" }))
        return () => {
            cancelled = true
            if (preview) URL.revokeObjectURL(preview)
        }
        // `content` is a new object on every render of the card: its texts say whether it changed
    }, [open, theme, content.main.text, content.secondary?.text, content.source, content.link, fileName]) // eslint-disable-line react-hooks/exhaustive-deps

    if (!open) return null

    const file = image.status === "ready" ? image.file : null
    const canShare = Boolean(file && typeof navigator !== "undefined" && navigator.canShare?.({ files: [file] }))

    const share = async () => {
        if (!file) return
        try {
            await navigator.share({ files: [file], title: shareTitle, text: url })
        } catch {
            // closed by the user, or refused by the device: nothing to show
        }
    }

    const download = () => {
        if (image.status !== "ready") return
        const link = document.createElement("a")
        link.href = image.preview
        link.download = image.file.name
        link.click()
    }

    return (
        <Suspense fallback={null}>
            <ModalShell open onClose={onClose} title={t("share_image_title")} size="md">
                {() => (
                    <div className="flex flex-col gap-4 p-2">
                        <Tabs value={theme} onValueChange={(value) => { setImage({ status: "drawing" }); setTheme(value as ShareImageThemeT) }}>
                            <TabsList aria-label={t("image_theme")} className="grid w-full grid-cols-2">
                                {THEMES.map((value) => <TabsTrigger key={value} value={value}>{t(`image_theme_${value}`)}</TabsTrigger>)}
                            </TabsList>
                        </Tabs>

                        <div className="flex justify-center rounded-lg border border-border bg-muted/40 p-2" aria-busy={image.status === "drawing"}>
                            {image.status === "ready" && (
                                // eslint-disable-next-line @next/next/no-img-element -- a local blob, not an optimizable image
                                <img src={image.preview} alt={shareTitle} className="max-h-[60vh] w-auto rounded-md shadow" />
                            )}
                            {image.status === "drawing" && <Skeleton className="aspect-square w-full max-w-sm" />}
                            {image.status === "error" && <p role="alert" className="p-6 text-sm text-muted-foreground">{t("image_error")}</p>}
                        </div>

                        {image.status === "ready" && image.cut && <p className="text-xs text-muted-foreground">{t("image_cut_note")}</p>}

                        <div className="flex flex-wrap gap-2">
                            {canShare && (
                                <Button type="button" className="flex-1 gap-2" onClick={() => void share()}>
                                    <RiShareLine className="size-4" aria-hidden />{t("image_share")}
                                </Button>
                            )}
                            <Button type="button" variant={canShare ? "outline" : "default"} className="flex-1 gap-2" disabled={!file} onClick={download}>
                                <RiDownloadLine className="size-4" aria-hidden />{t("image_download")}
                            </Button>
                        </div>
                    </div>
                )}
            </ModalShell>
        </Suspense>
    )
}
