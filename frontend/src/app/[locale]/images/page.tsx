"use client"
import { AppHeading } from "@/components/shared/app-heading";
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { RiAddLine } from "react-icons/ri"
import { useAuth } from "@/components/shared/hooks"
import { ImagesQuery } from "@/components/images"
import { ImagesFilters, ImagesGrid, ImagesGridSkeleton, AddEditImageModal } from "@/components/images"
import { ImageMagnifier } from "@/components/shared/images-magnifier"
import { Pagination } from "@/components/shared/pagination"
import { PathBar } from "@/components/shared/path-bar"
import { Button } from "@/components/shared/shadcn-ui"
import { ControlPanelCard, SideCard, SideColumn, SideLayout } from "@/components/shared/side-card"
import { ImageTypes } from "@/shared/types";

export default function ImagesPage() {
    const { images, images_count, filters, setFilters, isLoading, resetFilters } = ImagesQuery()
    const { limit, page } = filters
    const { isAdmin } = useAuth()
    const { t } = useTranslation("images")
    const [activeImage, setActiveImage] = useState<ImageTypes | null>(null)
    const [addImageModal, setAddImageModal] = useState<boolean>(false)
    const [updateImageModal, setUpdateImageModal] = useState<ImageTypes | null>(null)

    // the API sends visitors only the gallery images; admins get the others too
    const visibleImages = images

    const pagination = (
        <Pagination
            queryset={images}
            totalCount={images_count}
            setPage={(page: number) => setFilters({ ...filters, page })}
            page={page}
            appName="tools"
            limit={limit}
            disabled={isLoading}
        />
    )

    return (<>
        <ImageMagnifier
            activeImage={activeImage}
            setActiveImage={setActiveImage}
            setUpdateImageModal={({ image }) => setUpdateImageModal(image ?? null)}
            queryset={visibleImages}
        />

        <main className="flex flex-col gap-2.5">
            <PathBar />
            <SideLayout>
                <SideColumn>
                    <SideCard className="gap-1">
                        <AppHeading icon="gallery">{t("page_title")}</AppHeading>
                        <p className="text-sm text-muted-foreground">{t("page_description")}</p>
                    </SideCard>
                    {isAdmin && (
                        <ControlPanelCard>
                            <Button type="button" className="gap-2" onClick={() => setAddImageModal(true)}>
                                <RiAddLine aria-hidden /> {t("image_add_title")}
                            </Button>
                        </ControlPanelCard>
                    )}
                    <ImagesFilters
                        filters={filters}
                        setFilters={setFilters}
                        resetFilters={resetFilters}
                        imagesCount={images_count}
                        disabled={isLoading}
                    />
                </SideColumn>

                <section className="flex w-full min-w-0 flex-1 flex-col gap-3">
                    {images_count > limit && pagination}

                    {isLoading
                        ? <ImagesGridSkeleton count={Math.min(limit, 12)} />
                        : visibleImages.length === 0
                            ? <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-8 text-center text-card-foreground">
                                <p className="text-muted-foreground">{t("no_images_found")}</p>
                                <Button variant="secondary" onClick={resetFilters}>{t("reset_filters")}</Button>
                            </div>
                            : <ImagesGrid images={visibleImages} onOpen={setActiveImage} />}

                    {!isLoading && images_count > limit && pagination}
                </section>
            </SideLayout>
        </main>

        <AddEditImageModal open={addImageModal} onClose={() => setAddImageModal(false)} />
        <AddEditImageModal open={!!updateImageModal} onClose={() => setUpdateImageModal(null)} image={updateImageModal} />
    </>)
}
