"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { usePostsCache } from "@/components/posts";
import { ImageInput } from "@/components/shared/image-input";
import { useModalBusy, type ModalTheme } from "@/components/shared/modal-shell";
import { ImageSelectorModal } from "@/components/shared/modals/image-selector";
import {
    Alert,
    AlertDescription,
    Button,
    Input,
    Label,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Textarea,
} from "@/components/shared/shadcn-ui";
import { AppRoutes } from "@/shared/routes";
import { savePost, type SavePostInput } from "../actions";
import type { ImageTypes, PostTypes, PostVisibilityT } from "@/shared/types";
import { categoryKey } from "@/shared/lib/category-key"

/** Categories a post can have (the labels are in posts.json). */
const POST_CATEGORIES = ["programming", "place", "flag", "map", "logo", "religion", "other"];
const TITLE_MAX_LENGTH = 255;
const DESCRIPTION_MAX_LENGTH = 5000;
// The form is inside the modal: the lists of the selects must open above it.
const SELECT_LIST = "z-200 max-h-72";

const VISIBILITIES: PostVisibilityT[] = ["public", "friends", "private"];

export type AddEditPostFormPropsT = {
    onClose: () => void;
    /** Theme of the modal, passed on to the image picker. */
    theme?: ModalTheme;
    /** The post to edit. Without it the form creates a new post. */
    post?: PostTypes;
};

/** Add a post or edit an existing one. Texts live in posts.json. */
export function AddEditPostForm({ onClose, theme, post }: AddEditPostFormPropsT): JSX.Element {
    const { t } = useTranslation("posts");
    const router = useRouter();
    const { invalidatePosts } = usePostsCache();
    const { token } = useAuth();
    const handleError = useApiErrorHandler();
    const [error, setError] = useState<string | null>(null);
    const [title, setTitle] = useState<string>(post?.title ?? "");
    const [description, setDescription] = useState<string>(post?.description ?? "");
    const [images, setImages] = useState<ImageTypes[]>(post?.images ?? []);
    const [imageSelectorOpen, setImageSelectorOpen] = useState<boolean>(false);
    const [category, setCategory] = useState<string>(post?.category ?? "other");
    const [visibility, setVisibility] = useState<PostVisibilityT>(post?.visibility ?? "public");

    const { mutate, isPending: loading } = useMutation({
        mutationKey: ["posts", "save"],
        mutationFn: (input: SavePostInput) => savePost(input, token),
        retry: 0,
        // The lists (and the post page) on screen reload; the cached lists of other filters are marked stale.
        onSuccess: (): void => {
            if (post) router.replace(AppRoutes.post({ post_id: post.id }));
            invalidatePosts();
            onClose();
        },
        onError: handleError,
    });

    // The modal shows its loader (centered, blocks the form) while the post is being saved.
    useModalBusy(loading);

    const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();
        if (loading) return;
        if (description.trim().length === 0) {
            setError(t("post_error_description"));
            return;
        }
        setError(null);

        mutate({
            id: post?.id ?? 0,
            title: title.trim(),
            description: description.trim(),
            category,
            visibility,
            images: images.map((item) => item.id),
        });
    };

    return (
        <>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-2" noValidate>
                {error && (
                    <Alert variant="destructive" role="alert">
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="post-title">{t("post_title")}</Label>
                    <Input
                        id="post-title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        maxLength={TITLE_MAX_LENGTH}
                        placeholder={t("post_title")}
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="post-description">
                        {t("post_description")} <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                        id="post-description"
                        required
                        maxLength={DESCRIPTION_MAX_LENGTH}
                        placeholder={t("post_description")}
                        onChange={(e) => setDescription(e.target.value)}
                        value={description}
                        className="min-h-[140px]"
                    />
                </div>

                <ImageInput
                    setImage={() => {}}
                    image={null}
                    setImageSelectorModal={setImageSelectorOpen}
                    images={images}
                    setImages={setImages}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <Label>{t("post_category")}</Label>
                        <Select value={category} onValueChange={setCategory}>
                            <SelectTrigger className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className={SELECT_LIST}>
                                {POST_CATEGORIES.map((c) => (
                                    <SelectItem key={c} value={c}>
                                        {t(categoryKey(c), { ns: "common" })}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label>{t("post_visibility")}</Label>
                        <Select value={visibility} onValueChange={(value) => setVisibility(value as PostVisibilityT)}>
                            <SelectTrigger className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className={SELECT_LIST}>
                                {VISIBILITIES.map((v) => (
                                    <SelectItem key={v} value={v}>{t(`post_visibility_${v}`)}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2 border-t pt-3">
                    <Button type="submit" disabled={loading}>
                        {t("post_save")}
                    </Button>
                    <Button type="button" variant="ghost" onClick={onClose}>
                        {t("post_cancel")}
                    </Button>
                </div>
            </form>
            <ImageSelectorModal
                multiple
                open={imageSelectorOpen}
                onClose={() => setImageSelectorOpen(false)}
                images={images}
                setImages={setImages}
                maxImages={5}
                theme={theme}
            />
        </>
    );
}
