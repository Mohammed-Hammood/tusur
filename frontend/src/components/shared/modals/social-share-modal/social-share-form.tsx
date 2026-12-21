"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
    EmailShareButton,
    FacebookShareButton,
    LinkedinShareButton,
    TelegramShareButton,
    TwitterShareButton,
    VKShareButton,
    WhatsappShareButton,
} from "react-share";
import { FaFacebook, FaLinkedin, FaTelegram, FaVk, FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import { RiCheckLine, RiFileCopyLine, RiMailLine, RiShareForwardLine } from "react-icons/ri";
import { Button, Input, Label } from "@/components/shared/shadcn-ui";
import type { ShareLinkTypes } from "@/shared/types";

const COPIED_MS = 2000;
// react-share draws an unstyled button: give it the same size as the tile and a visible keyboard focus.
const NETWORK_BUTTON = "w-full rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export type SocialShareFormPropsT = {
    /** What is shared: the title, the path on this site and an optional picture. */
    item: ShareLinkTypes;
};

/** One network button: react-share handles the click, we only draw the tile. */
function Tile({ label, children }: { label: string; children: ReactNode }): JSX.Element {
    return (
        <span className="flex w-full flex-col items-center gap-1.5 rounded-md border bg-background/40 p-2.5 text-xs transition-colors hover:bg-muted">
            {children}
            <span>{label}</span>
        </span>
    );
}

/** Share dialog: preview, copyable link, native share (where supported) and social networks. Texts live in common.json. */
export function SocialShareForm({ item }: SocialShareFormPropsT): JSX.Element {
    const { t } = useTranslation("common");
    const inputRef = useRef<HTMLInputElement>(null);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const [copied, setCopied] = useState<boolean>(false);
    // The form is rendered only after the modal is opened in the browser, so `navigator` always exists here.
    const [canShare] = useState<boolean>(() => typeof navigator.share === "function");

    useEffect(() => () => clearTimeout(timer.current), []);

    const { title } = item;
    const image = typeof item.image === "string" ? item.image : item.image?.cdn;
    // `new URL` also handles a path without the leading slash and a path that is already a full address.
    const url = useMemo<string>(() => new URL(item.path, window.location.origin).href, [item.path]);
    const networkLabel = (name: string): string => t("share_on_network", { name });

    const copy = async (): Promise<void> => {
        try {
            await navigator.clipboard.writeText(url);
        } catch {
            // Clipboard API is blocked (e.g. insecure context): select the text so Ctrl+C works.
            inputRef.current?.select();
            return;
        }
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), COPIED_MS);
    };

    const nativeShare = (): void => {
        navigator.share({ title, url }).catch(() => {
            /* dismissed by the visitor */
        });
    };

    return (
        <div className="flex flex-col gap-4 p-4">
            <div className="flex items-center gap-3">
                {image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={image} alt="" className="h-16 w-24 shrink-0 rounded-md object-cover" />
                )}
                <p className="line-clamp-3 whitespace-pre-line text-sm font-medium" dir="auto">
                    {title}
                </p>
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="share-link">{t("share_link")}</Label>
                <div className="flex gap-2">
                    <Input
                        id="share-link"
                        ref={inputRef}
                        readOnly
                        dir="ltr"
                        value={url}
                        onFocus={(e) => e.target.select()}
                    />
                    <Button
                        type="button"
                        variant={copied ? "secondary" : "default"}
                        className="shrink-0 gap-1.5"
                        onClick={copy}
                    >
                        {copied ? <RiCheckLine aria-hidden /> : <RiFileCopyLine aria-hidden />}
                        {copied ? t("share_copied") : t("share_copy")}
                    </Button>
                    {/* Announces "copied" to screen readers; the button text changes too late for them. */}
                    <span role="status" className="sr-only">
                        {copied ? t("share_copied") : ""}
                    </span>
                </div>
            </div>

            {canShare && (
                <Button type="button" variant="outline" className="gap-2" onClick={nativeShare}>
                    <RiShareForwardLine aria-hidden /> {t("share_via")}…
                </Button>
            )}

            <div className="grid grid-cols-3 gap-2">
                <TelegramShareButton url={url} title={title} className={NETWORK_BUTTON} aria-label={networkLabel("Telegram")}>
                    <Tile label="Telegram">
                        <FaTelegram className="h-6 w-6 text-[#26A5E4]" aria-hidden />
                    </Tile>
                </TelegramShareButton>
                <WhatsappShareButton url={url} title={title} className={NETWORK_BUTTON} aria-label={networkLabel("WhatsApp")}>
                    <Tile label="WhatsApp">
                        <FaWhatsapp className="h-6 w-6 text-[#25D366]" aria-hidden />
                    </Tile>
                </WhatsappShareButton>
                <FacebookShareButton url={url} className={NETWORK_BUTTON} aria-label={networkLabel("Facebook")}>
                    <Tile label="Facebook">
                        <FaFacebook className="h-6 w-6 text-[#1877F2]" aria-hidden />
                    </Tile>
                </FacebookShareButton>
                <TwitterShareButton url={url} title={title} className={NETWORK_BUTTON} aria-label={networkLabel("X")}>
                    <Tile label="X">
                        <FaXTwitter className="h-6 w-6" aria-hidden />
                    </Tile>
                </TwitterShareButton>
                <LinkedinShareButton url={url} title={title} className={NETWORK_BUTTON} aria-label={networkLabel("LinkedIn")}>
                    <Tile label="LinkedIn">
                        <FaLinkedin className="h-6 w-6 text-[#0A66C2]" aria-hidden />
                    </Tile>
                </LinkedinShareButton>
                <VKShareButton url={url} title={title} image={image} className={NETWORK_BUTTON} aria-label={networkLabel("VK")}>
                    <Tile label="VK">
                        <FaVk className="h-6 w-6 text-[#0077FF]" aria-hidden />
                    </Tile>
                </VKShareButton>
                <EmailShareButton
                    url={url}
                    subject={title}
                    body={title}
                    separator=" - "
                    className={NETWORK_BUTTON}
                    aria-label={t("share_email")}
                >
                    <Tile label={t("share_email")}>
                        <RiMailLine className="h-6 w-6 text-muted-foreground" aria-hidden />
                    </Tile>
                </EmailShareButton>
            </div>
        </div>
    );
}
