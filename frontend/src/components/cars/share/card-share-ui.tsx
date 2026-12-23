"use client"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { RiImageLine, RiShareLine } from "react-icons/ri"
import { ShareImageModal, SocialShareModal } from "@/components/shared/modals"
import { Button } from "@/components/shared/shadcn-ui"
import type { ShareImageContentT } from "@/shared/lib/share-image"
import { localizedPath } from "@/shared/lib/site-url"

type Props = {
    /** The name of the car or company. */
    title: string
    /** The page of the card, without the language. */
    path: string
    /** The file name of the image, without its extension. */
    fileName: string
    /** What the image shows (see `ShareImageContentT`); read when the visitor opens it. */
    imageContent: (pagePath: string) => ShareImageContentT
}

/** The two share buttons of a car or company card: a link to its page (social networks, copy) and a picture of the card to save or send. */
export function CardShare({ title, path, fileName, imageContent }: Props) {
    const { t, i18n } = useTranslation("cars")
    const [isShareOpen, setShareOpen] = useState(false)
    const [isImageOpen, setImageOpen] = useState(false)
    const pagePath = localizedPath(i18n.language, path)

    return (
        <>
            <Button type="button" variant="ghost" size="icon" onClick={() => setShareOpen(true)} aria-label={t("share_link")} title={t("share_link")}>
                <RiShareLine className="size-4" aria-hidden />
            </Button>
            <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setImageOpen(true)}
                aria-label={t("share_image", { ns: "common" })}
                title={t("share_image", { ns: "common" })}
            >
                <RiImageLine className="size-4" aria-hidden />
            </Button>

            <SocialShareModal open={isShareOpen} onClose={() => setShareOpen(false)} item={{ title, path: pagePath }} />

            {isImageOpen && (
                <ShareImageModal
                    open
                    onClose={() => setImageOpen(false)}
                    content={imageContent(pagePath)}
                    shareTitle={title}
                    fileName={fileName}
                    url={`${window.location.origin}${pagePath}`}
                />
            )}
        </>
    )
}
