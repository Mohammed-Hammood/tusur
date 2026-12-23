"use client"
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { RiArrowLeftSLine, RiArrowRightSLine } from "react-icons/ri";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperT } from "swiper";
import { A11y, FreeMode, Mousewheel } from "swiper/modules";
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/a11y";
import clsx from "clsx";
import { ImageTypes } from "@/shared/types";

type Props = {
    images: ImageTypes[];
    activeId: number;
    onSelect: (image: ImageTypes) => void;
};

const ARROW = clsx(
    "flex h-full w-9 shrink-0 items-center justify-center border-0 bg-black text-white outline-0",
    "hover:bg-white hover:text-black disabled:pointer-events-none disabled:opacity-30",
    "focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
);

/**
 * The strip of images at the top of the magnifier: drag / swipe it left and right (it glides and stops anywhere),
 * scroll it with the mouse wheel or the arrows, click an image to open it. The open image is kept in view.
 * Thumbnails load with no width, so the carousel measures itself again whenever one loads.
 */
export function ImagesMagnifierThumbnails({ images, activeId, onSelect }: Props) {
    const { t } = useTranslation("common");
    const swiperRef = useRef<SwiperT | null>(null);
    const activeIndex = images.findIndex(({ id }) => id === activeId);

    // keep the open image in view when it changes (arrow keys, next / previous buttons): only scroll
    // when it is not fully visible, so clicking a visible thumbnail does not make the list jump
    useEffect(() => {
        const swiper = swiperRef.current;
        if (!swiper || activeIndex < 0) return;
        const slide = swiper.slides[activeIndex];
        if (slide && !slide.classList.contains("swiper-slide-fully-visible")) swiper.slideTo(Math.max(0, activeIndex - 1));
    }, [activeIndex]);

    return (
        <div dir="ltr" className="fixed inset-x-0 top-0 z-2 mx-auto flex h-20 w-[99%] items-stretch bg-black">
            <button type="button" className={ARROW} onClick={() => swiperRef.current?.slidePrev()} title={t("magnifier_scroll_left")} aria-label={t("magnifier_scroll_left")}>
                <RiArrowLeftSLine aria-hidden className="size-6" />
            </button>

            <Swiper
                modules={[FreeMode, Mousewheel, A11y]}
                className="h-full min-w-0 flex-1"
                slidesPerView="auto"
                spaceBetween={12}
                freeMode={{ enabled: true, momentumRatio: 0.6 }}
                mousewheel={{ forceToAxis: false, sensitivity: 0.8 }}
                grabCursor
                // the thumbnails get their width when they load: measure again then
                observer
                observeSlideChildren
                watchSlidesProgress
                // The thumbnails are buttons, and by default Swiper won't start a drag on a button:
                // allow it (a click right after a drag is still ignored, so dragging never opens an image).
                noSwipingSelector="input, select, option, textarea, video, label"
                initialSlide={Math.max(0, activeIndex)}
                onSwiper={(swiper) => { swiperRef.current = swiper; }}
                a11y={{ enabled: true }}
            >
                {images.map((item) => {
                    const active = item.id === activeId;
                    return (
                        <SwiperSlide key={item.id} className="flex! h-full! w-auto! items-center py-[3px]">
                            <button
                                type="button"
                                onClick={() => onSelect(item)}
                                aria-label={item.title || undefined}
                                aria-current={active ? "true" : undefined}
                                className="h-full cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-white"
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={item.cdn}
                                    alt=""
                                    draggable={false}
                                    onLoad={() => swiperRef.current?.update()}
                                    className={clsx(
                                        "h-full w-auto select-none transition-opacity hover:opacity-100",
                                        active ? "opacity-100 shadow-[0_0_20px_white] outline-solid outline-1 outline-black" : "opacity-70",
                                    )}
                                />
                            </button>
                        </SwiperSlide>
                    );
                })}
            </Swiper>

            <button type="button" className={ARROW} onClick={() => swiperRef.current?.slideNext()} title={t("magnifier_scroll_right")} aria-label={t("magnifier_scroll_right")}>
                <RiArrowRightSLine aria-hidden className="size-6" />
            </button>
        </div>
    );
}
