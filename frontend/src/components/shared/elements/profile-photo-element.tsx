"use client";
import Link from "next/link";
import { cn } from "@/shared/lib";
import { AppRoutes } from "@/shared/routes";
import type { ProfilePublicTypes, ProfileTypes } from "@/shared/types";

type ProfilePhotoElementPropsT = {
    profile: ProfilePublicTypes | ProfileTypes;
    onClick?: (value?: unknown) => void;
    /** Open the profile of the user when the photo is clicked. */
    link?: boolean;
    /** Any CSS size, e.g. "40px". */
    height?: string;
    width?: string;
    borderRadius?: string;
};

const IMAGE_CLASS =
    "block shrink-0 overflow-hidden hover:shadow-[0_0_10px_rgba(0,0,0,0.6)] hover:outline-solid hover:outline-1 hover:outline-white";

/** The photo of a user, round by default. */
export function ProfilePhotoElement({
    profile,
    onClick,
    link,
    height = "40px",
    width = "40px",
    borderRadius = "50%",
}: ProfilePhotoElementPropsT): JSX.Element {
    // sizes are free CSS values passed by the caller, so they can't be Tailwind classes
    const style = { width, height, borderRadius };
    const image = (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={profile.image.cdn} alt="" className="size-full object-cover" />
    );

    if (link) {
        return (
            <Link href={AppRoutes.profile({ domain: profile.domain })} onClick={onClick} style={style} className={IMAGE_CLASS}>
                {image}
            </Link>
        );
    }

    return (
        <div onClick={onClick} style={style} className={cn(IMAGE_CLASS, onClick && "cursor-pointer")}>
            {image}
        </div>
    );
}
