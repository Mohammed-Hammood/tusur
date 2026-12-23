"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { movieGenreKey } from "../lib"
import { RiShareLine, RiStarFill } from "react-icons/ri"
import { FavoritesToggler } from "@/components/shared/favorite-toggler"
import { Badge, Button, Card } from "@/components/shared/shadcn-ui"
import { AppRoutes } from "@/shared/routes";
import { MovieTypes, ShareLinkTypes } from "@/shared/types";

type Props = {
    movie: MovieTypes
    setShareLinkModal: (item: ShareLinkTypes) => void
    setGenre: (genre: string) => void
}

/** Card of one movie in the list of the movies page. */
export const MovieCard = ({ movie, setShareLinkModal, setGenre }: Props): JSX.Element => {
    const { t } = useTranslation()
    const imageURL = movie.image ? movie.image.cdn : movie.large_cover_image
    const href = AppRoutes.movie({ movie_id: movie.id, movie_slug: movie.slug })
    const genres = (movie.genres ?? []).map(genre => typeof genre === "string" ? genre : genre.title)

    return (
        <Card className="group flex flex-row overflow-hidden bg-card transition-shadow hover:shadow-md text-card-foreground">
            <Link href={href} tabIndex={-1} aria-hidden className="block w-[120px] shrink-0 overflow-hidden bg-muted sm:w-[190px]">
                {imageURL
                    ? <img
                        alt=""
                        src={imageURL}
                        loading="lazy"
                        className="h-full min-h-[180px] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] sm:min-h-[200px]"
                    />
                    : <div className="h-full min-h-[180px] w-full sm:min-h-[200px]" />}
            </Link>

            <div className="flex min-w-0 flex-1 flex-col gap-2 p-3">
                <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-bold leading-snug sm:text-lg">
                        <Link href={href} className="hover:underline">{movie.title}</Link>
                    </h2>
                    {movie.rating ? (
                        <Badge variant="secondary" className="shrink-0 gap-1" title={t("rating")}>
                            <RiStarFill aria-hidden className="text-amber-500" /> {movie.rating}
                        </Badge>
                    ) : null}
                </div>

                <p className="text-xs text-muted-foreground">{t("year")}: {movie.year}</p>

                {movie.summary?.length > 0 && (
                    <p className="line-clamp-3 text-sm text-muted-foreground">{movie.summary}</p>
                )}

                {genres.length > 0 && (
                    <ul className="flex flex-wrap gap-1.5" aria-label={t("genres")}>
                        {genres.map(genre => (
                            <li key={genre}>
                                <button
                                    type="button"
                                    onClick={() => setGenre(genre)}
                                    title={t("genre_click")}
                                    className="rounded-full bg-transparent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <Badge variant="outline" className="cursor-pointer hover:bg-accent">
                                        {t(movieGenreKey(genre), { defaultValue: genre })}
                                    </Badge>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}

                <div className="mt-auto flex items-center justify-end gap-1 pt-1">
                    <FavoritesToggler
                        title={movie.title}
                        image={movie.medium_cover_image || ""}
                        objectId={movie.id}
                        type={"Movie"}
                        slug={movie.slug}
                    />
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 bg-transparent"
                        aria-label={t("share")}
                        title={t("share")}
                        onClick={() => setShareLinkModal({ path: href, title: movie.title, image: imageURL })}
                    >
                        <RiShareLine className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </Card>
    )
}
