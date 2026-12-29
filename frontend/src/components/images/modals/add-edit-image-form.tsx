"use client";
import { useEffect, useState, type KeyboardEvent } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { RiCloseLine } from "react-icons/ri";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { useModalBusy } from "@/components/shared/modal-shell";
import {
    Badge,
    Button,
    Input,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Switch,
    Textarea,
} from "@/components/shared/shadcn-ui";
import { Endpoints } from "@/shared/constants";
import { saveImage, type SaveImageInput } from "../actions";
import { ImageCategories } from "../constants";
import type { ImageTypes } from "@/shared/types";
import { categoryKey } from "@/shared/lib/category-key"

const LIMITS = { title: 300, cdn: 1000, source: 1000, description: 1000 } as const

const schema = z.object({
    title: z.string().trim().min(1, "image_error_title").max(LIMITS.title),
    // the link of the image: the new API keeps only valid http(s) links (empty when a file is uploaded instead)
    cdn: z.union([z.literal(""), z.string().trim().max(LIMITS.cdn).url("image_error_cdn_url")]),
    source: z.string().trim().max(LIMITS.source),
    description: z.string().trim().max(LIMITS.description),
    category: z.string().min(1),
    in_gallery: z.boolean(),
    tags: z.array(z.object({ id: z.number(), title: z.string() })),
})

type FormValues = z.infer<typeof schema>

export type AddEditImageFormPropsT = {
    onClose: () => void
    /** The image to edit. Without it the form adds a new image. */
    image?: ImageTypes
}


// The form is inside the modal: the lists of the selects must open above it.
// Escape closes the list only, not the whole modal.
const selectContentProps = { className: "z-[200] max-h-72", onKeyUp: (e: KeyboardEvent) => e.stopPropagation() }

function FieldHeader({ label, htmlFor, count, max }: { label: string; htmlFor?: string; count?: number; max?: number }) {
    return (
        <div className="flex items-center justify-between">
            <Label htmlFor={htmlFor}>{label}</Label>
            {max !== undefined && <span className="text-xs tabular-nums text-muted-foreground">{count}/{max}</span>}
        </div>
    )
}

function FieldError({ message }: { message?: string }) {
    const { t } = useTranslation("images")
    return message ? <p role="alert" className="text-xs text-destructive">{t(message)}</p> : null
}

/**
 * Add / edit an image. A new image is a file uploaded from the device or the link of an image; any logged in user
 * adds images, and owners (and admins) edit them. Validated with zod; the gallery list is refreshed after saving.
 */
export function AddEditImageForm({ onClose, image }: AddEditImageFormPropsT): JSX.Element {
    const { t } = useTranslation("images")
    const queryClient = useQueryClient()
    const { token } = useAuth()
    const handleError = useApiErrorHandler()
    const [tagText, setTagText] = useState("")
    // a new image can be a file from the device instead of a link
    const canUpload = !image
    const [file, setFile] = useState<File | null>(null)
    const [filePreview, setFilePreview] = useState<string>("")
    useEffect(() => {
        // Needed as an effect: it creates a browser object URL and frees it in the cleanup.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (!file) return setFilePreview("")
        const objectUrl = URL.createObjectURL(file)
        setFilePreview(objectUrl)
        return () => URL.revokeObjectURL(objectUrl)
    }, [file])

    const { register, control, handleSubmit, setValue, setError, formState: { errors } } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            title: image?.title ?? "",
            cdn: image?.cdn ?? "",
            source: image?.source ?? "",
            description: image?.description ?? "",
            category: image?.category ?? "other",
            in_gallery: image?.in_gallery ?? image?.allowed_users !== "admin",
            tags: image?.tags ?? [],
        },
    })

    const { mutate, isPending: loading } = useMutation({
        mutationKey: ["images", "save"],
        mutationFn: (input: SaveImageInput) => saveImage({ imageId: image?.id ?? 0, image: input }, token),
        retry: 0,
        onError: handleError,
        onSuccess: () => {
            // reload every gallery list (and the image pickers of the new API)
            const imagesBase = Endpoints.imagesCreate
            queryClient.invalidateQueries({
                predicate: q => q.queryKey.some(part => typeof part === "string" && part.startsWith(imagesBase)),
            })
            onClose()
        },
    })

    // The modal shows its loader (centered, blocks the form) while the image is being saved.
    useModalBusy(loading)

    const [title, cdn, source, description, tags] = useWatch({ control, name: ["title", "cdn", "source", "description", "tags"] })
    const preview = filePreview || cdn.trim()

    const onSubmit = (values: FormValues): void => {
        if (loading) return
        if (!file && !values.cdn) {
            setError("cdn", { message: canUpload ? "image_error_file_or_cdn" : "image_error_cdn" })
            return
        }
        mutate({
            file,
            title: values.title,
            cdn: values.cdn,
            source: values.source,
            description: values.description,
            category: values.category,
            in_gallery: values.in_gallery,
            tags: values.tags,
        })
    }

    const addTag = () => {
        const text = tagText.trim().replace(/,$/, "").trim()
        setTagText("")
        if (!text || tags.some(item => item.title.toLowerCase() === text.toLowerCase())) return
        setValue("tags", [...tags, { id: Date.now(), title: text }], { shouldDirty: true })
    }

    const removeTag = (id: number) => setValue("tags", tags.filter(item => item.id !== id), { shouldDirty: true })

    const onTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" || e.key === ",") {
            e.preventDefault()
            addTag()
        } else if (e.key === "Backspace" && !tagText && tags.length) {
            removeTag(tags[tags.length - 1].id)
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4 p-2">

            <div className="flex flex-col gap-1.5">
                <FieldHeader label={t("image_title")} htmlFor="image-title" count={title.length} max={LIMITS.title} />
                <Input id="image-title" maxLength={LIMITS.title} autoComplete="off" aria-invalid={!!errors.title} {...register("title")} />
                <FieldError message={errors.title?.message} />
            </div>

            {canUpload && (
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="image-file">{t("image_file")}</Label>
                    <Input
                        id="image-file"
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={e => {
                            setFile(e.target.files?.[0] ?? null)
                            if (e.target.files?.[0]) setValue("cdn", "")
                        }}
                    />
                    <p className="text-xs text-muted-foreground">{t("image_file_or_link")}</p>
                </div>
            )}

            <div className="flex flex-col gap-1.5">
                <FieldHeader label={t("image_cdn")} htmlFor="image-cdn" count={cdn.length} max={LIMITS.cdn} />
                <Textarea
                    id="image-cdn"
                    dir="ltr"
                    rows={2}
                    maxLength={LIMITS.cdn}
                    aria-invalid={!!errors.cdn}
                    className="font-mono text-[13px] read-only:opacity-70"
                    readOnly={!!file}
                    {...register("cdn")}
                />
                <FieldError message={errors.cdn?.message} />
                {preview && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={preview}
                        alt=""
                        className="mt-1 max-h-48 w-auto self-start rounded-md border bg-muted object-contain"
                        onError={e => { e.currentTarget.style.display = "none" }}
                        onLoad={e => { e.currentTarget.style.display = "" }}
                    />
                )}
            </div>

            <div className="flex flex-col gap-1.5">
                <FieldHeader label={t("image_source")} htmlFor="image-source" count={source.length} max={LIMITS.source} />
                <Textarea id="image-source" dir="ltr" rows={2} maxLength={LIMITS.source} {...register("source")} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                    <Label>{t("image_category")}</Label>
                    <Controller
                        control={control}
                        name="category"
                        render={({ field }) => {
                            // Keep a legacy category selectable instead of silently changing it.
                            const categories: string[] = [...ImageCategories]
                            if (field.value && !categories.includes(field.value)) categories.push(field.value)
                            return (
                                <Select value={field.value} onValueChange={field.onChange}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent {...selectContentProps}>
                                        {categories.map(c => <SelectItem key={c} value={c}>{t(categoryKey(c), { ns: "common" })}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            )
                        }}
                    />
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="image-in-gallery">{t("image_in_gallery")}</Label>
                    <Controller
                        control={control}
                        name="in_gallery"
                        render={({ field }) => (
                            <div className="flex h-10 items-center gap-2">
                                <Switch id="image-in-gallery" checked={field.value} onCheckedChange={field.onChange} />
                                <span className="text-xs text-muted-foreground">
                                    {t(field.value ? "image_in_gallery_on" : "image_in_gallery_off")}
                                </span>
                            </div>
                        )}
                    />
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <FieldHeader label={t("image_description")} htmlFor="image-description" count={description.length} max={LIMITS.description} />
                <Textarea id="image-description" dir="auto" rows={3} maxLength={LIMITS.description} {...register("description")} />
            </div>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="image-tag">{t("image_tags")}</Label>
                {tags.length > 0 && (
                    <ul className="flex flex-wrap gap-1.5">
                        {tags.map(tag => (
                            <li key={tag.id}>
                                <Badge variant="secondary" className="gap-1 pe-1">
                                    {tag.title}
                                    <button
                                        type="button"
                                        onClick={() => removeTag(tag.id)}
                                        aria-label={`${t("image_delete_tag")}: ${tag.title}`}
                                        className="rounded-full p-0.5 hover:bg-black/10"
                                    >
                                        <RiCloseLine aria-hidden />
                                    </button>
                                </Badge>
                            </li>
                        ))}
                    </ul>
                )}
                <Input
                    id="image-tag"
                    value={tagText}
                    placeholder={t("image_tag_title")}
                    autoComplete="off"
                    onChange={e => setTagText(e.target.value)}
                    onKeyDown={onTagKeyDown}
                    onBlur={addTag}
                />
                <p className="text-xs text-muted-foreground">{t("image_tag_hint")}</p>
            </div>

            <div className="flex flex-wrap gap-2 border-t pt-3">
                <Button type="submit" disabled={loading}>{t("image_save")}</Button>
                <Button type="button" variant="ghost" onClick={onClose}>{t("image_cancel")}</Button>
            </div>
        </form>
    )
}
