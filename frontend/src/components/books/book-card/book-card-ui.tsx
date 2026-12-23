"use client"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { RiBook2Line, RiShareLine, RiStarFill } from "react-icons/ri"
import { FavoritesToggler } from "@/components/shared/favorite-toggler"
import { Badge, Button, Card } from "@/components/shared/shadcn-ui"
import { AppRoutes } from "@/shared/routes";
import { BookTypes, ShareLinkTypes } from "@/shared/types";

type Props = {
    book: BookTypes
    setShareLinkModal: (item: ShareLinkTypes) => void
    /** Click on a category: search for it. */
    setQuery: (query: string) => void
}

/** Card of one book in the list of the books page. */
export const BookCard = ({ book, setShareLinkModal, setQuery }: Props): JSX.Element => {
    const { t } = useTranslation()
    const href = AppRoutes.book({ library_id: book.library, book_id: book.id })
    const meta = [book.authors, book.year].filter(Boolean).join(" • ")

    return (
        <Card className="group flex flex-row overflow-hidden bg-card transition-shadow hover:shadow-md text-card-foreground">
            <Link href={href} tabIndex={-1} aria-hidden className="block w-[110px] shrink-0 overflow-hidden bg-muted sm:w-[150px]">
                {book.image
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img
                        alt=""
                        src={book.image}
                        loading="lazy"
                        className="h-full min-h-[180px] w-full object-contain transition-transform duration-300 group-hover:scale-[1.03] sm:min-h-[200px]"
                    />
                    : <div className="flex h-full min-h-[180px] w-full items-center justify-center text-muted-foreground sm:min-h-[200px]">
                        <RiBook2Line className="h-10 w-10 opacity-40" aria-hidden />
                    </div>}
            </Link>

            <div className="flex min-w-0 flex-1 flex-col gap-2 p-3">
                <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-bold leading-snug sm:text-lg">
                        <Link href={href} className="hover:underline">{book.title}</Link>
                    </h2>
                    {book.rating ? (
                        <Badge variant="secondary" className="shrink-0 gap-1" title={t("rating")}>
                            <RiStarFill aria-hidden className="text-amber-500" /> {book.rating}
                        </Badge>
                    ) : null}
                </div>

                {book.subtitle && <p className="text-sm text-muted-foreground">{book.subtitle}</p>}
                {meta && <p className="text-xs text-muted-foreground">{meta}</p>}

                {book.description && (
                    <p className="line-clamp-3 text-sm text-muted-foreground">{book.description}</p>
                )}

                {book.categories.length > 0 && (
                    <ul className="flex flex-wrap gap-1.5" aria-label={t("categories")}>
                        {book.categories.slice(0, 3).map(category => (
                            <li key={category}>
                                <button
                                    type="button"
                                    onClick={() => setQuery(category)}
                                    title={t("category_click")}
                                    className="rounded-full bg-transparent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <Badge variant="outline" className="cursor-pointer hover:bg-accent">{category}</Badge>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}

                <div className="mt-auto flex items-center justify-between gap-1 pt-1">
                    {book.price ? <Badge variant="outline">{t("price")}: {book.price}</Badge> : <span />}
                    <div className="flex items-center gap-1">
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
            </div>
        </Card>
    )
}
