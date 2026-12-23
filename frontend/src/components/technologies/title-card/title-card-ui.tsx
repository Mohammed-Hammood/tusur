"use client"
import { AppHeading } from "@/components/shared/app-heading"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { RiShareLine } from "react-icons/ri"
import { SocialShareModal } from "@/components/shared/modals"
import { Button } from "@/components/shared/shadcn-ui"
import { CollapsibleSideCard } from "@/components/shared/side-card"

/** The mini-app's title and description, first card of the side column, with a button that shares the current list. */
export function TitleCard() {
    const { t } = useTranslation("technologies")
    const title = t("technologies_app_title", { ns: "apps" })
    // the address holds the filters (see useFiltersUrlSync): it is read when the modal opens, so the shared link is the list as it is now
    const [sharedPath, setSharedPath] = useState<string | null>(null)

    return (
        <CollapsibleSideCard title={<AppHeading as="span" icon="technologies">{title}</AppHeading>} label={title} headingAs="h1">
            <p className="text-sm text-muted-foreground">{t("technologies_app_description", { ns: "apps" })}</p>
            <p className="text-xs text-muted-foreground">{t("logos_note")}</p>
            <Button
                type="button"
                variant="outline"
                className="w-fit gap-2"
                onClick={() => setSharedPath(`${window.location.pathname}${window.location.search}`)}
            >
                <RiShareLine className="size-4" aria-hidden />
                {t("share_list")}
            </Button>
            <SocialShareModal open={sharedPath !== null} onClose={() => setSharedPath(null)} item={sharedPath ? { title, path: sharedPath } : null} />
        </CollapsibleSideCard>
    )
}
