"use client"
import Link from "next/link"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/shared/shadcn-ui"
import { AppRoutes } from "@/shared/routes";
import { ArticleTypes } from "@/shared/types";

type Props = {
    author: ArticleTypes["user"]
}

/** "About the author" card shown under the article. */
export function ArticleAuthor({ author }: Props) {
    const { profile } = author
    const fullName = `${profile.first_name} ${profile.last_name}`.trim()
    const href = AppRoutes.profile({ domain: profile.domain })

    return (
        <section className="flex flex-col gap-2.5 rounded-lg bg-card p-3">
            <Link href={href} className="flex items-center gap-2.5 hover:underline">
                <Avatar>
                    <AvatarImage src={profile.image?.cdn} alt="" />
                    <AvatarFallback>{fullName.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <span className="font-medium">{fullName}</span>
            </Link>
            {profile.description && (
                <p className="whitespace-pre-wrap rounded-sm bg-muted/60 p-2.5 text-sm">{profile.description}</p>
            )}
        </section>
    )
}