"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useArticleSettings } from "@/components/articles/hooks"
import { useAuth } from "@/components/shared/hooks"
import { ArticleQuery } from "@/components/articles/queries"
import {
    ArticleActions,
    ArticleAuthor,
    ArticlePageSkeleton,
    ArticleSettings,
    ArticleView,
    AddEditArticleModal,
    ArticleComments,
    ArticleRatings,
    RecentlyRead,
    SimilarArticles,
} from "@/components/articles"
import { useArticlesHistoryStore } from "@/components/articles/store"
import { Feedback } from "@/components/shared/feedback"
import { ImageMagnifier } from "@/components/shared/images-magnifier"
import { SocialShareModal } from "@/components/shared/modals"
import { PathBar } from "@/components/shared/path-bar"
import { SideColumn, SideLayout } from "@/components/shared/side-card"
import { AppRoutes } from "@/shared/routes";
import { isContentLanguage } from "@/components/shared/language-select/languages";
import { articleLessonId } from "@/components/languages/lib/own";
import { ImageTypes } from "@/shared/types";

function ArticlePage() {
    const { article, isLoading, isFetching } = ArticleQuery()
    const { settings, update, reset, isDefault, ready: settingsReady } = useArticleSettings()
    const { isAdmin, profile } = useAuth()
    const router = useRouter()

    const [activeImage, setActiveImage] = useState<ImageTypes | null>(null)
    const [editModal, setEditModal] = useState(false)
    const [shareModal, setShareModal] = useState(false)

    const canView = !!article && (article.is_public || isAdmin)
    // only the author sees who rated the article
    const isOwner = !!article && !!profile && article.user.id === profile.id

    useEffect(() => {
        if (article && !article.is_public && !isAdmin) router.replace("/not-found")
    }, [article, isAdmin, router])

    // the list is saved on the device: read it on the client, then put every opened article at its top
    const loadHistory = useArticlesHistoryStore(state => state.load)
    const addToHistory = useArticlesHistoryStore(state => state.add)
    useEffect(() => loadHistory(), [loadHistory])
    useEffect(() => {
        if (!article || (!article.is_public && !isAdmin)) return
        addToHistory({
            id: article.id,
            title: article.title,
            path: AppRoutes.article({ article_id: article.id, article_slug: article.title.replaceAll(" ", "+") }),
            image: article.image?.cdn,
            language: article.language,
        })
    }, [article, isAdmin, addToHistory])

    if (isLoading || (!article && isFetching) || !settingsReady) {
        return (
            <main className="flex flex-col gap-2.5">
                <PathBar />
                <ArticlePageSkeleton />
            </main>
        )
    }

    return (<>
        <main className="flex flex-col gap-2.5">
            <PathBar subPaths={[{ title: article?.title ?? "", path: "" }]} />

            {canView && (
                <SideLayout>
                    <SideColumn>
                        <ArticleActions
                            onShare={() => setShareModal(true)}
                            onEdit={isAdmin ? () => setEditModal(true) : undefined}
                            lessonHref={isContentLanguage(article.language)
                                ? AppRoutes.language_lesson({ lang: article.language, lesson_id: articleLessonId(article.id) })
                                : undefined}
                        />
                        <ArticleSettings
                            settings={settings}
                            onChange={update}
                            onReset={reset}
                            isDefault={isDefault}
                        />
                        <SimilarArticles article={article} />
                        <RecentlyRead currentId={article.id} />
                    </SideColumn>

                    <div
                        className="mx-auto flex w-full min-w-0 flex-col gap-3"
                        style={{ maxWidth: settings.maxWidth }}
                    >
                        <ArticleView article={article} settings={settings} onSettingsChange={update} onImageClick={setActiveImage} />
                        <ArticleAuthor author={article.user} />
                        <Feedback appName="articles" object={article} />
                        {isOwner && <ArticleRatings articleId={article.id} />}
                        <ArticleComments articleId={article.id} />
                    </div>
                </SideLayout>
            )}
        </main>

        <ImageMagnifier activeImage={activeImage} setActiveImage={setActiveImage} />

        <AddEditArticleModal open={editModal} onClose={() => setEditModal(false)} article={article} />
        <SocialShareModal
            open={shareModal}
            onClose={() => setShareModal(false)}
            item={
                article && {
                    ...article,
                    image: article.image ?? undefined,
                    path: AppRoutes.article({
                        article_id: article.id,
                        article_slug: article.title.replaceAll(" ", "+"),
                    }),
                }
            }
        />
    </>)
}

export default ArticlePage