"use client"
import { useState } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { movieGenreKey } from "@/components/movies/lib"
import { RiDownload2Line, RiHeart3Line, RiStarFill } from "react-icons/ri"
import { MovieQuery } from "@/components/movies"
import { ImageMagnifier } from "@/components/shared/images-magnifier"
import { Loader } from "@/components/shared/loaders"
import { PathBar } from "@/components/shared/path-bar"
import {
    Badge,
    Card,
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/shared/shadcn-ui"
import { AppRoutes } from "@/shared/routes";
import { ImageTypes, MovieTypes } from "@/shared/types";

type TorrentT = { hash: string, size: string, quality: string, type: string }

const TRACKERS = [
    "udp://open.demonii.com:1337/announce",
    "udp://tracker.openbittorrent.com:80",
    "udp://tracker.coppersurfer.tk:6969",
    "udp://glotorrents.pw:6969/announce",
    "udp://tracker.opentrackr.org:1337/announce",
    "udp://torrent.gresille.org:80/announce",
    "udp://p4p.arenabg.com:1337",
    "http://track.one:1234/announce",
    "udp://tracker.leechers-paradise.org:6969",
    "udp://track.two:80",
].map(tracker => `tr=${tracker}`).join("&")

export default function MoviePage() {
    const { suggestions, movie, isLoading } = MovieQuery()
    const [screenshots, setScreenshots] = useState<ImageTypes[]>([])
    const [activeImage, setActiveImage] = useState<ImageTypes | null>(null)
    const { t } = useTranslation()

    const getMagnetURL = (torrent_hash: string): string => {
        const encodedMovieName = movie && movie.title ? movie.title.replaceAll(" ", "+") : "movieName"
        return `magnet:?xt=urn:btih:${torrent_hash}&dn=${encodedMovieName}&${TRACKERS}`
    }

    if (isLoading) return (<Loader size={100} position="fixed" />)
    if (!movie) return null

    const sectionTitle = "mb-2 text-sm font-semibold"

    return (
        <main className="movie-page flex w-full justify-center">
            <ImageMagnifier
                activeImage={activeImage}
                setActiveImage={(image: ImageTypes | null) => { if (!image) { setScreenshots([]) } setActiveImage(image) }}
                queryset={screenshots.length > 0 ? screenshots : undefined}
            />
            <div className="flex w-full max-w-[900px] flex-col justify-center gap-2.5">
                <PathBar subPaths={[{ title: movie.title, path: "" }]} />

                <Card className="flex flex-col gap-4 bg-card p-4 md:flex-row text-card-foreground">
                    {movie.image && (
                        <div className="shrink-0 overflow-hidden rounded-md md:w-[260px]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                alt=""
                                src={movie.image.cdn}
                                onClick={() => setActiveImage(movie.image || null)}
                                className="mx-auto max-h-[70vh] w-full cursor-zoom-in object-contain"
                            />
                        </div>
                    )}

                    <div className="flex min-w-0 flex-1 flex-col gap-3">
                        {movie.title && <h1 className="text-2xl font-bold leading-tight">{movie.title}</h1>}

                        <div className="flex flex-wrap items-center gap-2 text-sm">
                            {movie.year ? <Badge variant="secondary">{t("year")}: {movie.year}</Badge> : null}
                            {movie.rating ? (
                                <Badge variant="secondary" className="gap-1">
                                    <RiStarFill aria-hidden className="text-amber-500" /> {t("rating")}: {movie.rating}
                                </Badge>
                            ) : null}
                            {movie.language ? <Badge variant="secondary">{t("language")}: {movie.language}</Badge> : null}
                            {movie.download_count ? (
                                <Badge variant="outline" className="gap-1"><RiDownload2Line aria-hidden /> {t("download")}: {movie.download_count}</Badge>
                            ) : null}
                            {movie.like_count ? (
                                <Badge variant="outline" className="gap-1"><RiHeart3Line aria-hidden /> {t("likes")}: {movie.like_count}</Badge>
                            ) : null}
                        </div>

                        {movie.genres && movie.genres.length > 0 && (
                            <ul className="flex flex-wrap gap-1.5" aria-label={t("genres")}>
                                {movie.genres.map(item => (
                                    <li key={item.id}>
                                        <Badge variant="outline">{t(movieGenreKey(item.title), { defaultValue: item.title })}</Badge>
                                    </li>
                                ))}
                            </ul>
                        )}

                        {movie.description && (
                            <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{movie.description}</p>
                        )}

                        {movie.torrents && movie.torrents.length > 0 && (
                            <div>
                                <h2 className={sectionTitle}>{t("magnet_urls")}</h2>
                                <div className="flex flex-wrap gap-2">
                                    {movie.torrents.map((torrent: TorrentT, index: number) => (
                                        <a
                                            key={index}
                                            href={getMagnetURL(torrent.hash)}
                                            rel="noreferrer"
                                            download
                                            target="_blank"
                                            className="rounded-sm bg-green-800 px-2.5 py-1 text-xs text-white no-underline hover:bg-green-700"
                                        >
                                            {torrent.type}, {torrent.quality}, {torrent.size}
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </Card>

                {movie.screenshots.length > 0 && (
                    <Card className="bg-card p-4 text-card-foreground">
                        <h2 className={sectionTitle}>{t("screenshots")}</h2>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                            {movie.screenshots.map(item => (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    key={item.id}
                                    src={item.cdn}
                                    alt=""
                                    loading="lazy"
                                    onClick={() => { setActiveImage(item); setScreenshots(movie.screenshots) }}
                                    className="aspect-video w-full cursor-zoom-in rounded-sm object-cover"
                                />
                            ))}
                        </div>
                    </Card>
                )}

                {movie.cast.length > 0 && (
                    <Card className="bg-card p-4 text-card-foreground">
                        <h2 className={sectionTitle}>{t("cast")}</h2>
                        <div className="flex gap-2.5 overflow-x-auto pb-2">
                            {movie.cast.map((actor, index: number) => (
                                <div
                                    key={index}
                                    className="flex h-[170px] w-[110px] shrink-0 flex-col gap-1 overflow-hidden rounded-md bg-black p-2.5 text-center text-xs text-white"
                                >
                                    <div className="line-clamp-2 min-h-8">{actor.name}</div>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={actor.image} alt="" loading="lazy" className="min-h-0 flex-1 object-contain" />
                                </div>
                            ))}
                        </div>
                    </Card>
                )}

                {suggestions && suggestions.length > 0 && (
                    <section className="overflow-hidden rounded-lg border border-border bg-card text-card-foreground">
                        {/* a card in the theme's colors, like the other sections of the page */}
                        <h2 className="m-0 px-3 pt-3 text-sm font-semibold">{t("similar_movies")}</h2>
                        <Carousel opts={{ align: "start", dragFree: true }} className="p-3 pt-2">
                            <CarouselContent>
                                {suggestions.map((item: MovieTypes) => (
                                    <CarouselItem key={item.id} className="basis-[166px]">
                                        <Link
                                            href={AppRoutes.movie({ movie_id: item.id, movie_slug: item.slug })}
                                            className="flex h-[300px] flex-col overflow-hidden rounded-md border border-border bg-card text-card-foreground no-underline transition-colors hover:border-highlight"
                                        >
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={item.medium_cover_image} alt="" loading="lazy" className="min-h-0 flex-1 object-cover" />
                                            <div className="truncate px-2 pt-1 text-xs" title={item.title}>{item.title}</div>
                                            <div className="px-2 pb-1 text-xs opacity-70">{item.year}</div>
                                        </Link>
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                            <CarouselPrevious className="left-2 bg-card/90 text-card-foreground" />
                            <CarouselNext className="right-2 bg-card/90 text-card-foreground" />
                        </Carousel>
                    </section>
                )}
            </div>
        </main>
    )
}
