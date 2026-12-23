"use client"
import { useEffect, useRef, useState } from "react"
import { authorNameIn } from "@/shared/lib/author-name";
import { languageDir } from "@/components/shared/language-select";
import { useTranslation } from "react-i18next"
import {
    RiArrowUpDownLine,
    RiCake2Line,
    RiCameraLine,
    RiForbidLine,
    RiImageEditLine,
    RiLockLine,
    RiLockUnlockLine,
    RiSendPlaneLine,
    RiUserLine,
    RiZoomInLine,
} from "react-icons/ri"
import { useMutation } from "@tanstack/react-query"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { ImageMagnifier } from "@/components/shared/images-magnifier"
import { Button, Card } from "@/components/shared/shadcn-ui"
import { updateCoverPosition, updateProfileEditMode } from "../actions"
import { FriendButton } from "../friend-button"
import { AccountImageModal, BlockUserModal } from "../modals"
import { cn } from "@/shared/lib";
import { ImageTypes, ProfilePublicTypes, ProfileTypes, QuoteTypes } from "@/shared/types";

type Props = {
    profile: ProfileTypes | ProfilePublicTypes
    isProfileOwner: boolean
    quote: QuoteTypes | null
    email_verified?: boolean
    /**
     * Called when a visitor presses "Message" on someone else's profile. The page opens the messages modal:
     * a mini-app must not import another mini-app. Without it the button is not shown.
     */
    onSendMessage?: (profile: ProfilePublicTypes) => void
    /** Called once the visitor blocked this user: the page must leave (it can't be loaded again). */
    onBlocked?: () => void
}

const BG_POSITIONS = ["top", "center", "bottom"] as const

/** Small white icon button that sits on the cover image. */
function CoverButton({ label, onClick, pressed, children }: { label: string; onClick: () => void; pressed?: boolean; children: React.ReactNode }) {
    return (
        <Button
            type="button"
            variant="secondary"
            size="icon"
            className="h-8 w-8 bg-card/90 hover:bg-card text-card-foreground"
            aria-label={label}
            aria-pressed={pressed}
            title={label}
            onClick={onClick}
        >
            {children}
        </Button>
    )
}

/** Header of a profile page: cover + avatar, owner tools, quote, personal info and the "Message" button. */
export function ProfileTemplate({ profile, isProfileOwner, quote, onSendMessage, onBlocked }: Props) {
    const { t } = useTranslation()
    const { isAdmin, login, token } = useAuth()
    const handleError = useApiErrorHandler()
    const coverRef = useRef<HTMLDivElement>(null)
    const [imageModal, setImageModal] = useState(false)
    const [blockModal, setBlockModal] = useState(false)
    const [editMode, setEditMode] = useState<boolean>("edit_mode" in profile ? profile.edit_mode : false)
    const [backgroundPosition, setBackgroundPosition] = useState<number>(profile.cover_position_y ?? 0)
    const [backgroundImageModal, setBackgroundImageModal] = useState(false)
    const [activeImage, setActiveImage] = useState<ImageTypes | null>(null)

    // Both changes are shown right away; when the server refuses one, the screen goes back to the saved value.
    const { mutate: saveCoverPosition } = useMutation({
        mutationKey: ["profile", "cover-position"],
        mutationFn: ({ position }: { position: number; previous: number }) => updateCoverPosition(position, token),
        retry: 0,
        onSuccess: login,
        onError: (error, { previous }) => {
            setBackgroundPosition(previous)
            handleError(error)
        },
    })

    const { mutate: saveEditMode } = useMutation({
        mutationKey: ["profile", "edit-mode"],
        mutationFn: ({ value }: { value: boolean }) => updateProfileEditMode(value, token),
        retry: 0,
        onSuccess: login,
        onError: (error, { value }) => {
            setEditMode(!value)
            handleError(error)
        },
    })

    const handleBgImagePosition = () => {
        const newPosition = backgroundPosition === 2 ? 0 : backgroundPosition + 1
        saveCoverPosition({ position: newPosition, previous: backgroundPosition })
        setBackgroundPosition(newPosition)
    }

    const handleEditMode = () => {
        saveEditMode({ value: !editMode })
        setEditMode(!editMode)
    }

    // Only admins may use the context menu (save image as ...) on the cover.
    useEffect(() => {
        const onContextMenu = (e: MouseEvent) => {
            const cover = coverRef.current
            if (cover && e.target instanceof Node && cover.contains(e.target) && !isAdmin) e.preventDefault()
        }
        document.addEventListener("contextmenu", onContextMenu)
        return () => document.removeEventListener("contextmenu", onContextMenu)
    }, [isAdmin])

    const canEdit = editMode && isProfileOwner
    const fullName = [profile.first_name, profile.patronymic?.trim(), profile.last_name].filter(Boolean).join(" ")

    return (
        <>
            <div className="flex w-full flex-col gap-2.5">
                <Card className="overflow-hidden">
                    <div
                        ref={coverRef}
                        className="relative flex h-44 flex-col justify-between bg-muted bg-cover bg-no-repeat p-3 sm:h-60"
                        style={{
                            backgroundImage: profile.background_image?.cdn ? `url(${profile.background_image.cdn})` : undefined,
                            backgroundPosition: BG_POSITIONS[backgroundPosition] ?? "top",
                        }}
                    >
                        <button
                            type="button"
                            onClick={() => setActiveImage(profile.image)}
                            aria-label={fullName}
                            className="size-24 cursor-zoom-in select-none overflow-hidden rounded-full border-2 border-white bg-card focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:size-[120px] text-card-foreground"
                        >
                            <img src={profile.image.cdn} alt="" className="size-full object-cover" />
                        </button>

                        <div className="flex items-center justify-between gap-2">
                            {canEdit
                                ? <CoverButton label={t("edit_photo")} onClick={() => setImageModal(true)}><RiImageEditLine /></CoverButton>
                                : <span />}
                            <div className="flex items-center gap-1.5">
                                {canEdit && <>
                                    <CoverButton label={t("move_cover")} onClick={handleBgImagePosition}><RiArrowUpDownLine /></CoverButton>
                                    <CoverButton label={t("change_cover")} onClick={() => setBackgroundImageModal(true)}><RiCameraLine /></CoverButton>
                                </>}
                                {/* the owner shows / hides the edit buttons of the photo and the cover */}
                                {isProfileOwner && (
                                    <CoverButton
                                        label={t(editMode ? "hide_edit_buttons" : "show_edit_buttons")}
                                        pressed={editMode}
                                        onClick={handleEditMode}
                                    >
                                        {editMode ? <RiLockUnlockLine /> : <RiLockLine />}
                                    </CoverButton>
                                )}
                                <CoverButton label={t("zoom_cover")} onClick={() => setActiveImage(profile.background_image)}><RiZoomInLine /></CoverButton>
                            </div>
                        </div>
                    </div>
                </Card>


                {profile.is_quote_visible && quote && (
                    <Card className="flex flex-col gap-1 p-3" dir={languageDir(quote.language)}>
                        <p className="whitespace-pre-line">{quote.quote}</p>
                        <p className="text-sm text-muted-foreground">
                            {authorNameIn(quote.author, quote.language)}
                        </p>
                    </Card>
                )}

                <Card className="flex flex-col gap-2.5 p-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <RiUserLine aria-hidden className="shrink-0" />
                        <span className="font-semibold">{fullName}</span>
                        {profile.domain && <span dir="ltr" className="text-sm text-muted-foreground">({profile.domain})</span>}
                    </div>


                    {isProfileOwner && "birthday" in profile && profile.birthday && (
                        <div className="flex items-center gap-2 text-sm">
                            <RiCake2Line aria-hidden className="shrink-0" />
                            <span>{t("birthday")} {profile.birthday}</span>
                        </div>
                    )}

                    {profile.description && <p className={cn("whitespace-pre-line wrap-break-word text-sm")}>{profile.description}</p>}

                    {!isProfileOwner && "friends_count" in profile && typeof profile.friends_count === "number" && (
                        <p className="text-sm text-muted-foreground">{t("friends_count", { count: profile.friends_count })}</p>
                    )}

                    {!isProfileOwner && !("edit_mode" in profile) && (onSendMessage || ("friendship" in profile && profile.friendship)) && (
                        <div className="flex flex-wrap items-center gap-2">
                            {onSendMessage && (
                                <Button type="button" className="gap-1.5" onClick={() => onSendMessage(profile)}>
                                    <RiSendPlaneLine aria-hidden /> {t("send_message")}
                                </Button>
                            )}
                            {"friendship" in profile && profile.friendship && (
                                // a new key when the profile changes: the button starts from that profile's state
                                <FriendButton key={profile.domain} handle={profile.domain} friendship={profile.friendship} size="default" />
                            )}
                            {onBlocked && (
                                <Button type="button" variant="ghost" className="gap-1.5 text-destructive" onClick={() => setBlockModal(true)}>
                                    <RiForbidLine aria-hidden /> {t("block_user")}
                                </Button>
                            )}
                        </div>
                    )}
                </Card>
            </div>

            <ImageMagnifier activeImage={activeImage} setActiveImage={setActiveImage} />
            <AccountImageModal
                open={imageModal}
                onClose={() => setImageModal(false)}
                kind="image"
                image={profile.image}
            />
            <AccountImageModal
                open={backgroundImageModal}
                onClose={() => setBackgroundImageModal(false)}
                kind="background_image"
                image={profile.background_image}
            />
            {onBlocked && !("edit_mode" in profile) && (
                <BlockUserModal open={blockModal} onClose={() => setBlockModal(false)} user={profile} onBlocked={onBlocked} />
            )}
        </>
    )
}
