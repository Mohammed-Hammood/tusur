"use client";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Images, RefreshCw, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/shared/shadcn-ui/button";
import { Input } from "@/components/shared/shadcn-ui/input";
import { Skeleton } from "@/components/shared/shadcn-ui/skeleton";
import type { ImageTypes } from "@/shared/types";
import { IMAGE_GRID_CLASS, ImageGrid } from "./image-grid";
import { ImageViewer } from "./image-viewer";
import { useImageSearch } from "./hooks/use-image-search";
import { useImageSelection } from "./hooks/use-image-selection";
import type { ImageSelectorSelectionT } from "./image-selector-types";

const SKELETONS = 12;

export type ImageSelectorFormPropsT = ImageSelectorSelectionT & {
    /** Closes the modal the form is in (pass the `close` of the ModalShell). */
    onClose: () => void;
    /**
     * Close the modal right after the choice is handed over. Default: true.
     * Set it to false when the caller closes the modal itself, e.g. after it has saved the choice.
     */
    closeOnChoose?: boolean;
};

/**
 * Lets the visitor search the images and choose one (or several). It fills the body of a ModalShell:
 * `ImageSelectorModal` for a picker opened from a form, or directly inside a modal that is the picker.
 * Texts live in image-selector.json.
 */
export function ImageSelectorForm({ onClose, closeOnChoose = true, ...selectionProps }: ImageSelectorFormPropsT): JSX.Element {
    const { t } = useTranslation("image-selector");
    const { text, setText, search, images: found, isLoading, isError, refetch } = useImageSearch();
    const { selected, isMultiple, maxImages, toggle, clear, confirm } = useImageSelection(selectionProps);
    const [enlarged, setEnlarged] = useState<ImageTypes | null>(null);

    const handleSearch = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();
        search();
    };

    const handleChoose = (): void => {
        if (confirm() && closeOnChoose) onClose();
    };

    const showResults = !isLoading && !isError;

    return (
        // `h-full` fills an expanded modal; `min-h` gives a normal modal a fixed height, so the list scrolls inside the box.
        <div className="flex h-full min-h-[min(80vmin,calc(100dvh-9rem))] flex-col gap-2 p-3">
            <ImageViewer image={enlarged} images={found} onChange={setEnlarged} />

            <form onSubmit={handleSearch} role="search" className="flex gap-1">
                <Input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={t("image_selector_search_placeholder")}
                    aria-label={t("image_selector_search_placeholder")}
                    autoFocus
                />
                <Button
                    type="submit"
                    variant="outline"
                    size="icon"
                    title={t("image_selector_search")}
                    aria-label={t("image_selector_search")}
                >
                    <Search className="size-4" aria-hidden />
                </Button>
            </form>

            {isMultiple && (
                <div className="flex items-center gap-3 text-sm">
                    <span className="flex items-center gap-1.5" title={t("image_selector_selected")}>
                        <Images className="size-4" aria-hidden />
                        <span dir="ltr">
                            {selected.length}/{maxImages}
                        </span>
                    </span>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        title={t("image_selector_clear")}
                        aria-label={t("image_selector_clear")}
                        disabled={selected.length === 0}
                        onClick={clear}
                    >
                        <Trash2 className="size-4" aria-hidden />
                    </Button>
                </div>
            )}

            <div className="min-h-0 flex-1 overflow-y-auto rounded-md border p-2" aria-busy={isLoading}>
                {isLoading && (
                    <div role="status" className={IMAGE_GRID_CLASS}>
                        <span className="sr-only">{t("image_selector_loading")}</span>
                        {Array.from({ length: SKELETONS }, (_, i) => (
                            <Skeleton key={i} className="aspect-video w-full" />
                        ))}
                    </div>
                )}
                {isError && (
                    <div role="alert" className="flex flex-col items-center gap-2 py-6 text-center text-sm">
                        <p className="text-destructive">{t("image_selector_load_error")}</p>
                        <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
                            <RefreshCw className="me-2 size-4" aria-hidden />
                            {t("image_selector_retry")}
                        </Button>
                    </div>
                )}
                {showResults && found.length === 0 && (
                    <p className="py-6 text-center text-sm text-muted-foreground">{t("image_selector_empty")}</p>
                )}
                {showResults && found.length > 0 && (
                    <ImageGrid
                        images={found}
                        selectedIds={selected.map((item) => item.id)}
                        onToggle={toggle}
                        onEnlarge={setEnlarged}
                    />
                )}
            </div>

            <div className="flex gap-1">
                <Button type="button" onClick={handleChoose} disabled={!isMultiple && selected.length === 0}>
                    {t("image_selector_choose")}
                </Button>
                <Button type="button" variant="secondary" onClick={onClose}>
                    {t("image_selector_cancel")}
                </Button>
            </div>
        </div>
    );
}
