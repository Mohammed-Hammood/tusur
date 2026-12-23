"use client"
import { useState } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiBook2Line, RiExternalLinkLine, RiShareLine, RiStarFill } from "react-icons/ri"
import { BookQuery } from "@/components/books"
import { FavoritesToggler } from "@/components/shared/favorite-toggler"
import { ImageMagnifier } from "@/components/shared/images-magnifier"
import { Loader } from "@/components/shared/loaders"
import { SocialShareModal } from "@/components/shared/modals"
import { PathBar } from "@/components/shared/path-bar"
import { Badge, Button, Card } from "@/components/shared/shadcn-ui"
import { ImageObject } from "@/components/books/lib";
import { AppRoutes } from "@/shared/routes";
import { ImageTypes, ShareLinkTypes } from "@/shared/types";

export default function BookPage() {
    const { book, isLoading, isError, refetch } = BookQuery()
    const [activeImage, setActiveImage] = useState<ImageTypes | null>(null)
    const [shareLinkModal, setShareLinkModal] = useState<ShareLinkTypes | null>(null)
    const { t } = useTranslation()

    if (isLoading) return (<Loader size={100} borderWidth={4} position="fixed" />)

    if (!book) return (
        <main className="flex w-full justify-center">
            <div className="flex w-full max-w-[900px] flex-col gap-3">
                <PathBar />
                <Card className="flex flex-col items-center gap-3 bg-card p-8 text-center text-card-foreground">
                    <p className="font-medium">{isError ? t("error_title") : t("book_not_found")}</p>
                    <p className="text-sm text-muted-foreground">{isError ? t("error_hint") : t("book_not_found_hint")}</p>
                    <div className="flex gap-2">
                        {isError && <Button variant="secondary" onClick={() => refetch()}>{t("retry")}</Button>}
                        <Button asChild variant="secondary"><Link href={AppRoutes.books}>{t("back_to_books")}</Link></Button>
                    </div>
                </Card>
            </div>
        </main>
    )

    const href = AppRoutes.book({ library_id: book.library, book_id: book.id })
    const sectionTitle = "mb-2 text-sm font-semibold"
    const details = [
        { label: t("authors"), value: book.authors },
        { label: t("publisher"), value: book.publisher },
        { label: t("isbn"), value: book.isbn },
        { label: t("library_label"), value: t(`library_${book.library}`) },
    ].filter(item => item.value)

    return (
        <main className="book-page flex w-full justify-center">
            <ImageMagnifier
                activeImage={activeImage}
                setActiveImage={setActiveImage}
            />
            <div className="flex w-full max-w-[900px] flex-col justify-center gap-2.5">
                <PathBar subPaths={[{ title: book.title, path: "" }]} />

                <Card className="flex flex-col gap-4 bg-card p-4 md:flex-row text-card-foreground">
                    <div className="shrink-0 overflow-hidden rounded-md md:w-[260px]">
                        {book.image
                            // eslint-disable-next-line @next/next/no-img-element
                            ? <img
                                alt=""
                                src={book.image}
                                onClick={() => setActiveImage(ImageObject({ title: book.title, cdn: book.image, description: book.description }))}
                                className="mx-auto max-h-[70vh] w-full cursor-zoom-in object-contain"
                            />
                            : <div className="flex h-[260px] w-full items-center justify-center rounded-md bg-muted text-muted-foreground">
                                <RiBook2Line className="h-12 w-12 opacity-40" aria-hidden />
                            </div>}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-3">
                        <div>
                            <h1 className="text-2xl font-bold leading-tight">{book.title}</h1>
                            {book.subtitle && <p className="mt-1 text-sm text-muted-foreground">{book.subtitle}</p>}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-sm">
                            {book.year ? <Badge variant="secondary">{t("year")}: {book.year}</Badge> : null}
                            {book.rating ? (
                                <Badge variant="secondary" className="gap-1">
                                    <RiStarFill aria-hidden className="text-amber-500" /> {t("rating")}: {book.rating}
                                </Badge>
                            ) : null}
                            {book.language ? <Badge variant="secondary">{t("language")}: {t(`language_${book.language}`, { defaultValue: book.language })}</Badge> : null}
                            {book.pages ? <Badge variant="secondary">{t("pages")}: {book.pages}</Badge> : null}
                            {book.price ? <Badge variant="outline">{t("price")}: {book.price}</Badge> : null}
                        </div>

                        {book.categories.length > 0 && (
                            <ul className="flex flex-wrap gap-1.5" aria-label={t("categories")}>
                                {book.categories.map(category => (
                                    <li key={category}><Badge variant="outline">{category}</Badge></li>
                                ))}
                            </ul>
                        )}

                        {details.length > 0 && (
                            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">
                                {details.map(item => (
                                    <div key={item.label} className="contents">
                                        <dt className="text-muted-foreground">{item.label}</dt>
                                        <dd>{item.value}</dd>
                                    </div>
                                ))}
                            </dl>
                        )}

                        {book.description && (
                            <div>
                                <h2 className={sectionTitle}>{t("summary")}</h2>
                                <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{book.description}</p>
                            </div>
                        )}

                        {(book.links.length > 0 || book.url) && (
                            <div>
                                <h2 className={sectionTitle}>{t("read_and_download")}</h2>
                                <div className="flex flex-wrap gap-2">
                                    {book.links.map(item => (
                                        <Button key={item.url} asChild variant="secondary" size="sm">
                                            <a href={item.url} target="_blank" rel="noreferrer" className="gap-1.5">
                                                {item.label || t(`link_${item.kind}`, { defaultValue: item.kind })}
                                                <RiExternalLinkLine aria-hidden />
                                            </a>
                                        </Button>
                                    ))}
                                    {book.url && !book.links.some(item => item.url === book.url) && (
                                        <Button asChild variant="outline" size="sm">
                                            <a href={book.url} target="_blank" rel="noreferrer" className="gap-1.5">
                                                {t("link_page", { library: t(`library_${book.library}`) })}
                                                <RiExternalLinkLine aria-hidden />
                                            </a>
                                        </Button>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="mt-auto flex items-center justify-end gap-1">
                            <FavoritesToggler
                                title={book.title}
                                image={book.image}
                                objectId={book.id}
                                type="Book"
                                library={book.library}
                                slug=""
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 bg-transparent"
                                aria-label={t("share")}
                                title={t("share")}
                                onClick={() => setShareLinkModal({ path: href, title: book.title, image: book.image })}
                            >
                                <RiShareLine className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </Card>
            </div>
            <SocialShareModal open={!!shareLinkModal} onClose={() => setShareLinkModal(null)} item={shareLinkModal} />
        </main>
    )
}