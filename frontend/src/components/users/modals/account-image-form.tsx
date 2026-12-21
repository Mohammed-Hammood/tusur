"use client";
import { useMutation } from "@tanstack/react-query";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { useModalBusy } from "@/components/shared/modal-shell";
import { ImageSelectorForm } from "@/components/shared/modals/image-selector/image-selector-form";
import type { ImageTypes } from "@/shared/types";
import { updateProfileImage, type ProfileImageKind } from "../actions";

/** The photo of the profile, or its cover (the name is the one the API uses in the url). */
export type AccountImageKindT = ProfileImageKind;

export type AccountImageFormPropsT = {
    onClose: () => void;
    kind: AccountImageKindT;
    image?: ImageTypes | null;
};

/** The image picker; the chosen image is saved to the profile. */
export function AccountImageForm({ onClose, kind, image }: AccountImageFormPropsT): JSX.Element {
    const { login, token } = useAuth();
    const handleError = useApiErrorHandler();

    const { mutate, isPending: loading } = useMutation({
        mutationKey: ["profile", "image", kind],
        mutationFn: (chosen: ImageTypes) => updateProfileImage(kind, chosen.id, token),
        retry: 0,
        onSuccess: (data): void => {
            login(data);
            onClose();
        },
        onError: handleError,
    });

    // The modal shows its own loader while the image is being saved.
    useModalBusy(loading);

    // `closeOnChoose={false}`: the modal must stay open until the image is saved (the mutation closes it),
    // otherwise the request would be lost.
    return <ImageSelectorForm image={image} setImage={(chosen) => !loading && mutate(chosen)} closeOnChoose={false} onClose={onClose} />;
}
