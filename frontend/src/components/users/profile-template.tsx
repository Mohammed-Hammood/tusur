"use client"
import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import {
    RiArrowUpDownLine,
    RiCake2Line,
    RiCameraLine,
    RiImageEditLine,
    RiLockLine,
    RiLockUnlockLine,
    RiUserLine,
    RiZoomInLine,
} from "react-icons/ri"
import { useMutation } from "@tanstack/react-query"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { ImageMagnifier } from "@/components/shared/images-magnifier"
import { Button, Card } from "@/components/shared/shadcn-ui"
import { updateProfileEditMode, updateProfileSettings } from "./actions"
import { AccountImageModal } from "./modals"
import { cn } from "@/shared/lib";
import { ImageTypes, ProfilePublicTypes, ProfileTypes } from "@/shared/types";

type Props = {
    profile: ProfileTypes | ProfilePublicTypes
    isProfileOwner: boolean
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

/** A profile page: cover + avatar, owner tools and personal info. */
export function ProfileTemplate({ profile, isProfileOwner }: Props) {
    const { t } = useTranslation()
    const { isAdmin, login, token } = useAuth()
    const handleError = useApiErrorHandler()
    const coverRef = useRef<HTMLDivElement>(null)
    const [imageModal, setImageModal] = useState(false)
    const [editMode, setEditMode] = useState<boolean>("edit_mode" in profile ? profile.edit_mode : false)
    const [backgroundPosition, setBackgroundPosition] = useState<number>(profile.settings.background_image_position_y || 0)
    const [backgroundImageModal, setBackgroundImageModal] = useState(false)
    const [activeImage, setActiveImage] = useState<ImageTypes | null>(null)

    // Both changes are shown right away; when the server refuses one, the screen goes back to the saved value.
    const { mutate: saveCoverPosition } = useMutation({
        mutationKey: ["profile", "settings"],
        mutationFn: ({ position }: { position: number; previous: number }) =>
            updateProfileSettings({ ...profile.settings, background_image_position_y: position }, token),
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
                            className="size-24 cursor-zoom-in select-none overflow-hidden rounded-full border-2 border-white bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:size-[120px] text-card-foreground"
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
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

                    {profile.description && <p className={cn("whitespace-pre-line break-words text-sm")}>{profile.description}</p>}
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
        </>
    )
}
