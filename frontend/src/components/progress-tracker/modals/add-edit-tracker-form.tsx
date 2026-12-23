"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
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
    Switch,
    Textarea,
} from "@/components/shared/shadcn-ui";
import { useInvalidateTrackers } from "@/components/progress-tracker/hooks"
import { useModalBusy, type ModalTheme } from "@/components/shared/modal-shell";
import { ImageSelectorModal } from "@/components/shared/modals/image-selector";
import { ImageInput } from "@/components/shared/image-input";
import { AppRoutes } from "@/shared/routes";
import { DEFAULT_TRACKER_TYPE, DefaultTrackersFilters, TRACKER_TYPES } from "../constants";
import { TrackerTypeLabel } from "../tracker-type";
import type { TrackersFiltersTypes, TrackerTypes, TrackerTypeT, ImageTypes } from "@/shared/types";
import { saveTracker, type TrackersResponse, type SaveTrackerInput } from "../actions";
import { ALL_LANGUAGES, LanguageSelect, toLanguageCode } from "@/components/shared/language-select";
import { StatusSelect } from "../status-select";
import { categoryKey } from "@/shared/lib/category-key"
import { cn } from "@/shared/lib";

const DESCRIPTION_MAX_LENGTH = 2000;
// The form is inside the modal: the lists of the selects must open above it.
const SELECT_LIST = "z-200 max-h-72";

export type AddEditTrackerFormPropsT = {
    onClose: () => void;
    /** Theme of the modal, passed on to the image picker. */
    theme?: ModalTheme;
    /** The tracker to edit. Without it the form creates a new tracker. */
    tracker?: TrackerTypes;
    /** Detail page: receives the tracker after it is saved. */
    setTracker?: (value: TrackerTypes | null) => void;
    /** Open the new tracker's page after it is created. */
    redirect?: boolean;
    /** List page: the filters in use, the saved tracker is returned in that list. */
    filters?: TrackersFiltersTypes;
    /** The categories of the quotes (the quotes app owns the list: the route passes it). */
    quoteCategories: readonly string[];
};

type TrackerFormErrorT = {
    key: "tracker_error_title" | "tracker_error_image" | "tracker_error_description";
    max?: number;
};


/** Add a tracker or edit an existing one. Texts live in progress-tracker.json. */
export function AddEditTrackerForm({
    onClose,
    theme,
    tracker,
    setTracker,
    redirect = false,
    filters = DefaultTrackersFilters,
    quoteCategories,
}: AddEditTrackerFormPropsT): JSX.Element {
    const { t } = useTranslation("progress-tracker");
    const router = useRouter();
    const invalidateTrackers = useInvalidateTrackers();
    const { token } = useAuth();
    const handleError = useApiErrorHandler();

    const [imageSelectorOpen, setImageSelectorOpen] = useState<boolean>(false);
    const [title, setTitle] = useState<string>(tracker?.title ?? "");
    const [type, setType] = useState<TrackerTypeT>(tracker?.type ?? DEFAULT_TRACKER_TYPE);
    const [description, setDescription] = useState<string>(tracker?.description ?? "");
    const [image, setImage] = useState<ImageTypes | null>(tracker?.image ?? null);
    const [status, setStatus] = useState<TrackerTypes["status"]>(tracker?.status ?? "Active");
    const [addToProgress, setAddToProgress] = useState<boolean>(tracker?.add_to_progress ?? true);
    const [isQuoteVisible, setIsQuoteVisible] = useState<boolean>(tracker?.is_quote_visible ?? true);
    const [quoteCategory, setQuoteCategory] = useState<string>(tracker?.quote_category ?? "all");
    // a language code, or "all" (the API sends "" for "any language")
    const [quoteLanguage, setQuoteLanguage] = useState<string>(toLanguageCode(tracker?.quote_language) ?? "all");
    const [error, setError] = useState<TrackerFormErrorT | null>(null);

    const { mutate, isPending: loading } = useMutation({
        mutationKey: ["progress-tracker", "save"],
        mutationFn: (input: SaveTrackerInput) => saveTracker(input, filters, token),
        retry: 0,
        onSuccess: ({ tracker: saved, tracker_id }: TrackersResponse): void => {
            invalidateTrackers();
            // the page of the tracker shows what the server saved
            if (tracker && setTracker) setTracker(saved);
            if (redirect) router.replace(AppRoutes.tracker({ tracker_id }));
            onClose();
        },
        onError: handleError,
    });

    // The modal shows its loader (centered, blocks the form) while the tracker is being saved.
    useModalBusy(loading);

    const validate = (): TrackerFormErrorT | null => {
        if (title.trim().length === 0) return { key: "tracker_error_title" };
        if (!image) return { key: "tracker_error_image" };
        if (description.trim().length > DESCRIPTION_MAX_LENGTH) {
            return { key: "tracker_error_description", max: DESCRIPTION_MAX_LENGTH };
        }
        return null;
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();
        if (loading) return;

        const validationError = validate();
        setError(validationError);
        if (validationError || !image) return;

        mutate({
            id: tracker?.id ?? 0,
            user: tracker?.user ?? 0,
            image: image.id,
            title: title.trim(),
            type,
            description: description.trim(),
            status,
            is_quote_visible: isQuoteVisible,
            quote_category: quoteCategory,
            quote_language: quoteLanguage,
            add_to_progress: addToProgress,
        });
    };

    return (
        <>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-2" noValidate>
                {error && (
                    <Alert variant="destructive" role="alert">
                        <AlertDescription>{t(error.key, { max: error.max })}</AlertDescription>
                    </Alert>
                )}

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="tracker-title">
                        {t("tracker_title")} <span className="text-destructive">*</span>
                    </Label>
                    <Input
                        id="tracker-title"
                        required
                        value={title}
                        placeholder={t("tracker_title")}
                        autoComplete="off"
                        onChange={(e) => setTitle(e.target.value)}
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="tracker-type">{t("tracker_type")}</Label>
                    <Select value={type} onValueChange={(value) => setType(value as TrackerTypeT)}>
                        <SelectTrigger id="tracker-type">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className={SELECT_LIST}>
                            {TRACKER_TYPES.map((item) => (
                                <SelectItem key={item} value={item}>
                                    <TrackerTypeLabel type={item} />
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="tracker-description">{t("tracker_description")}</Label>
                    <Textarea
                        id="tracker-description"
                        rows={4}
                        value={description}
                        maxLength={DESCRIPTION_MAX_LENGTH}
                        placeholder={t("tracker_description")}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                    <span className="text-xs text-muted-foreground" dir="ltr">
                        {description.length}/{DESCRIPTION_MAX_LENGTH}
                    </span>
                </div>

                <div className="flex flex-col gap-1.5">
                    <ImageInput
                        labelInnerText="tracker_image"
                        required
                        image={image}
                        setImage={setImage}
                        setImageSelectorModal={setImageSelectorOpen}
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <Label htmlFor="tracker-status">{t("tracker_status")}</Label>
                    <StatusSelect id="tracker-status" value={status} onChange={setStatus} />
                </div>

                <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="tracker-add-to-progress">{t("tracker_add_to_progress")}</Label>
                    <Switch id="tracker-add-to-progress" checked={addToProgress} onCheckedChange={setAddToProgress} />
                </div>

                <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="tracker-quote-visible">{t("tracker_show_quote")}</Label>
                    <Switch id="tracker-quote-visible" checked={isQuoteVisible} onCheckedChange={setIsQuoteVisible} />
                </div>

                {isQuoteVisible && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="tracker-quote-category">{t("tracker_quote_category")}</Label>
                            <Select value={quoteCategory} onValueChange={setQuoteCategory}>
                                <SelectTrigger id="tracker-quote-category">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className={SELECT_LIST}>
                                    {["all", ...quoteCategories].map((item) => (
                                        <SelectItem key={item} value={item}>
                                            {t(categoryKey(item), { ns: "common" })}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="tracker-quote-language">{t("tracker_quote_language")}</Label>
                            <LanguageSelect
                                id="tracker-quote-language"
                                withAll
                                value={toLanguageCode(quoteLanguage) ?? ALL_LANGUAGES}
                                onChange={(value) => setQuoteLanguage(value)}
                            />
                        </div>
                    </div>
                )}

                <Button type="submit" disabled={loading} className="self-start mt-2">
                    {t("tracker_save")}
                </Button>
            </form>
            <ImageSelectorModal
                open={imageSelectorOpen}
                onClose={() => setImageSelectorOpen(false)}
                image={image}
                setImage={setImage}
                theme={theme}
            />
        </>
    );
}
