"use client"
import { useState } from "react";
import { Libraries, ObjectsTypes } from "@/shared/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks";
import { setFavorite } from "./favorite-toggler-api";
import { useFavoritesList } from "./use-favorites-list";
import { useAuthModals } from "@/components/shared/auth-modals";
import { RiHeart3Fill, RiHeart3Line } from "react-icons/ri";
import { Endpoints } from "@/shared/constants";
import { cn } from "@/shared/lib";
import { useTranslation } from "react-i18next";

type Props = {
    objectId: string | number;
    image: string;
    title: string;
    slug: string;
    library?: Libraries;
    type: ObjectsTypes;
}

export const FavoritesToggler = (props: Props): JSX.Element => {
    const { favorites: favoritesList } = useFavoritesList()
    const { objectId, image, title, library, slug, type } = props;
    const { t } = useTranslation("common")
    const { isAuthenticated, token } = useAuth()
    const { openLogin } = useAuthModals()

    const queryClient = useQueryClient()
    const handleError = useApiErrorHandler()

    // saved: what the server says; choice: the last click (the heart changes at once, before the list reloads)
    const saved = favoritesList.some((item) => item.type === type && item.objectId.toString() === objectId.toString());
    const [choice, setChoice] = useState<boolean | null>(null);
    const inFavorites = choice ?? saved;

    const favorite = {
        objectId,
        image,
        title,
        appName: type,
        library,
        type,
        slug
    }

    // The heart changes at once; when the API refuses, it goes back and the error is shown.
    const { mutate } = useMutation({
        mutationKey: ["favorites", "toggle"],
        mutationFn: (add: boolean) => setFavorite({ favorite, add }, token),
        retry: 0,
        // every cached favorites list reloads, so the favorites page shows the change
        onSuccess: () => queryClient.invalidateQueries({
            predicate: ({ queryKey }) => typeof queryKey[0] === "string" && queryKey[0].startsWith(Endpoints.favoritesBase),
        }),
        onError: (error, add) => {
            setChoice(!add)
            handleError(error)
        },
    })

    const addToFavoritesToggle = (): void => {
        if (!isAuthenticated) {
            openLogin()
            return;
        }
        const add = !inFavorites
        setChoice(add)
        mutate(add)
    }

    return (<>
        <button
            type={'button'}
            onClick={addToFavoritesToggle}
            title={t(inFavorites ? "favorites_remove" : "favorites_add")}
            aria-label={t(inFavorites ? "favorites_remove" : "favorites_add")}
            aria-pressed={inFavorites}
            className={cn(
                "relative inline-flex cursor-pointer items-center justify-center bg-transparent px-[5px] py-px",
                "hover:rounded-sm hover:bg-[color-mix(in_srgb,currentColor_12%,transparent)] [&_svg]:h-3.5 [&_svg]:w-3.5",
            )}
        >
            {inFavorites ? <RiHeart3Fill aria-hidden className="text-red-500" /> : <RiHeart3Line aria-hidden />}
        </button>

    </>)
}
