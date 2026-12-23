"use client"
import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { ImageTypes } from "@/shared/types";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/components/shared/hooks";
import {
    RiAnticlockwiseLine,
    RiArrowLeftLine,
    RiArrowRightLine,
    RiClockwiseLine,
    RiCloseLine,
    RiContrast2Fill,
    RiEditBoxLine,
    RiImageLine,
    RiInformationFill,
    RiZoomInLine,
    RiZoomOutLine,
} from "react-icons/ri";
import clsx from "clsx";
import { ImagesMagnifierThumbnails } from "./images-magnifier-thumbnails";

interface Props {
    queryset?: ImageTypes[] | null;
    activeImage: ImageTypes | null;
    info?: boolean;
    slider?: boolean;
    setActiveImage: (image: ImageTypes | null) => void;
    setUpdateImageModal?: ({ isVisible }: { isVisible: boolean, image?: ImageTypes }) => void;
}

interface View { x: number; y: number; scale: number }
interface Point { x: number; y: number }

const MIN_SCALE = 0.25;
const MAX_SCALE = 8;
const BUTTON_STEP = 1.25;
const KEY_STEP = 1.1;
const DOUBLE_TAP_SCALE = 2.5;
const DOUBLE_TAP_MS = 300;
const DRAG_THRESHOLD = 4;      // px before a press counts as a drag
const KEEP_VISIBLE = 120;      // px of the image that must stay on screen
const FRICTION = 0.92;         // inertia decay per frame
const INITIAL_VIEW: View = { x: 0, y: 0, scale: 1 };

// Tailwind class groups (kept here so the JSX stays readable).
const BACKGROUNDS = {
    bgBlur: "bg-black/35 backdrop-blur-[5px]",
    bgDark: "bg-black/85",
} as const;

const CONTROL_GROUP =
    "flex items-center justify-center overflow-hidden rounded-[5px] bg-black transition-shadow hover:shadow-[0_0_10px_white]";

const CONTROL_BUTTON = [
    "flex h-[30px] cursor-pointer items-center justify-center border-0 bg-black px-2.5 text-white outline-0",
    "hover:bg-white hover:text-black",
    "focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
    "[&_svg]:size-[15px] [&_svg]:shrink-0",
].join(" ");

/** The names of the photo sites an admin can search (shown in the photo credit). */
const EXTERNAL_PROVIDER_NAMES = { unsplash: "Unsplash", pixabay: "Pixabay" } as const;
const INFO_CARD = "pointer-events-auto flex w-full max-w-[800px] gap-[5px] rounded-[5px] bg-white p-2.5 text-black shadow-[0_0_2px_white]";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function ImageMagnifier(props: Props) {
    const { queryset, activeImage, setActiveImage, setUpdateImageModal } = props;
    const { t } = useTranslation("common");
    const { isAdmin } = useAuth();

    const [background, setBackground] = useState<"bgBlur" | "bgDark">("bgBlur");
    const [view, setView] = useState<View>(INITIAL_VIEW);
    const [rotation, setRotation] = useState<number>(0);
    const [info, setInfo] = useState<boolean>(props.info ?? false);
    const [slider, setSlider] = useState<boolean>(props.slider !== undefined ? props.slider : true);
    const [isMoving, setIsMoving] = useState<boolean>(false);
    const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");

    const stageRef = useRef<HTMLDivElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);
    const viewRef = useRef<View>(INITIAL_VIEW);
    const rotationRef = useRef<number>(0);
    const pointers = useRef(new Map<number, Point>());
    const rafRef = useRef<number | null>(null);
    const gesture = useRef({
        moved: false,
        pinched: false,
        downOnImage: false,
        start: { x: 0, y: 0 } as Point,
        lastMove: { x: 0, y: 0, time: 0 },
        velocity: { x: 0, y: 0 } as Point,
        pinchDistance: 0,
        pinchScale: 1,
        pinchMid: { x: 0, y: 0 } as Point,
        lastTap: { time: 0, x: 0, y: 0 },
    });

    /* ------------------------------------------------------------------ */
    /* View helpers                                                        */
    /* ------------------------------------------------------------------ */

    // Keeps the image from being dragged completely out of the screen.
    const constrain = useCallback((next: View, rotationValue: number): View => {
        const stage = stageRef.current;
        const img = imgRef.current;
        const scale = clamp(next.scale, MIN_SCALE, MAX_SCALE);
        if (!stage || !img) return { ...next, scale };
        const quarterTurn = Math.abs(Math.round(rotationValue / 90)) % 2 === 1;
        const width = (quarterTurn ? img.offsetHeight : img.offsetWidth) * scale;
        const height = (quarterTurn ? img.offsetWidth : img.offsetHeight) * scale;
        const limitX = Math.max(0, (width + stage.clientWidth) / 2 - KEEP_VISIBLE);
        const limitY = Math.max(0, (height + stage.clientHeight) / 2 - KEEP_VISIBLE);
        return { scale, x: clamp(next.x, -limitX, limitX), y: clamp(next.y, -limitY, limitY) };
    }, []);

    const applyView = useCallback((next: View, rotationValue: number = rotationRef.current) => {
        const constrained = constrain(next, rotationValue);
        viewRef.current = constrained;
        setView(constrained);
    }, [constrain]);

    const stopInertia = useCallback(() => {
        if (rafRef.current !== null) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        }
    }, []);

    // Zoom while keeping the point under (clientX, clientY) fixed on screen.
    const zoomAt = useCallback((nextScale: number, clientX?: number, clientY?: number) => {
        const stage = stageRef.current;
        const current = viewRef.current;
        const scale = clamp(nextScale, MIN_SCALE, MAX_SCALE);
        let px = 0;
        let py = 0;
        if (stage && clientX !== undefined && clientY !== undefined) {
            const rect = stage.getBoundingClientRect();
            px = clientX - (rect.left + rect.width / 2);
            py = clientY - (rect.top + rect.height / 2);
        }
        const ratio = scale / current.scale;
        applyView({ scale, x: px - (px - current.x) * ratio, y: py - (py - current.y) * ratio });
    }, [applyView]);

    const resetView = useCallback(() => {
        stopInertia();
        applyView(INITIAL_VIEW);
    }, [applyView, stopInertia]);

    const rotate = useCallback((direction: 1 | -1) => {
        const next = rotationRef.current + direction * 90;
        rotationRef.current = next;
        setRotation(next);
        applyView(viewRef.current, next);
    }, [applyView]);

    const close = useCallback(() => {
        stopInertia();
        setActiveImage(null);
    }, [setActiveImage, stopInertia]);

    const handleImagesSlider = useCallback((action: "+" | "-"): void => {
        if (!queryset) return;
        const activeIndex = queryset.findIndex(({ id }) => id === activeImage?.id);
        const target = activeIndex + (action === "+" ? 1 : -1);
        if (activeIndex !== -1 && target >= 0 && target < queryset.length) {
            setActiveImage(queryset[target]);
        }
    }, [queryset, activeImage, setActiveImage]);

    /* ------------------------------------------------------------------ */
    /* Per-image reset + body scroll lock                                  */
    /* ------------------------------------------------------------------ */

    useEffect(() => {
        stopInertia();
        pointers.current.clear();
        viewRef.current = INITIAL_VIEW;
        rotationRef.current = 0;
        setView(INITIAL_VIEW);
        setRotation(0);
        setIsMoving(false);
        // A cached image can already be complete before onLoad is attached.
        setStatus(imgRef.current?.complete && imgRef.current.naturalWidth > 0 ? "loaded" : "loading");
    }, [activeImage?.id, stopInertia]);

    useEffect(() => {
        if (!activeImage) return;
        const body = document.body;
        const previous = body.style.overflowY;
        body.style.overflowY = "hidden";
        return () => { body.style.overflowY = previous || "auto"; };
    }, [activeImage]);

    useEffect(() => () => stopInertia(), [stopInertia]);

    /* ------------------------------------------------------------------ */
    /* Keyboard                                                            */
    /* ------------------------------------------------------------------ */

    useEffect(() => {
        if (!activeImage) return;
        const onKeyDown = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement | null;
            if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
            const scale = viewRef.current.scale;
            switch (e.key) {
                case "ArrowRight": handleImagesSlider("+"); break;
                case "ArrowLeft": handleImagesSlider("-"); break;
                case "-": case "ArrowDown": e.preventDefault(); zoomAt(scale / KEY_STEP); break;
                case "+": case "=": case "ArrowUp": e.preventDefault(); zoomAt(scale * KEY_STEP); break;
                case "0": case "Backspace": resetView(); break;
                case "r": case "R": rotate(e.shiftKey ? -1 : 1); break;
                case "Escape": close(); break;
                default: break;
            }
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [activeImage, handleImagesSlider, zoomAt, resetView, rotate, close]);

    /* ------------------------------------------------------------------ */
    /* Wheel / trackpad pinch (needs a non-passive listener)               */
    /* ------------------------------------------------------------------ */

    useEffect(() => {
        const stage = stageRef.current;
        if (!stage || !activeImage) return;
        const onWheel = (e: WheelEvent) => {
            e.preventDefault();
            stopInertia();
            const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
            const speed = e.ctrlKey ? 0.01 : 0.0015; // ctrlKey = trackpad pinch
            zoomAt(viewRef.current.scale * Math.exp(-delta * speed), e.clientX, e.clientY);
        };
        stage.addEventListener("wheel", onWheel, { passive: false });
        return () => stage.removeEventListener("wheel", onWheel);
    }, [activeImage, zoomAt, stopInertia]);

    /* ------------------------------------------------------------------ */
    /* Preload the neighbours (the thumbnails carousel keeps the open one in view) */
    /* ------------------------------------------------------------------ */

    useEffect(() => {
        if (!activeImage || !queryset) return;
        const index = queryset.findIndex(({ id }) => id === activeImage.id);
        [queryset[index - 1], queryset[index + 1]].forEach(item => {
            if (item) new Image().src = item.cdn;
        });
    }, [activeImage, queryset]);

    /* ------------------------------------------------------------------ */
    /* Pointer gestures: drag, pinch, double tap, inertia                  */
    /* ------------------------------------------------------------------ */

    const startPinch = () => {
        const [a, b] = Array.from(pointers.current.values());
        const g = gesture.current;
        g.pinchDistance = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        g.pinchScale = viewRef.current.scale;
        g.pinchMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        g.pinched = true;
    };

    const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        stopInertia();
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const g = gesture.current;
        if (pointers.current.size === 1) {
            g.moved = false;
            g.pinched = false;
            g.downOnImage = e.target === imgRef.current;
            g.start = { x: e.clientX, y: e.clientY };
            g.lastMove = { x: e.clientX, y: e.clientY, time: performance.now() };
            g.velocity = { x: 0, y: 0 };
        } else if (pointers.current.size === 2) {
            startPinch();
        }
        setIsMoving(true);
    };

    const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
        const previous = pointers.current.get(e.pointerId);
        if (!previous) return;
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const g = gesture.current;
        const current = viewRef.current;

        if (pointers.current.size >= 2) {
            const [a, b] = Array.from(pointers.current.values());
            const distance = Math.hypot(b.x - a.x, b.y - a.y) || 1;
            const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
            const stage = stageRef.current;
            if (!stage) return;
            const rect = stage.getBoundingClientRect();
            const scale = clamp(g.pinchScale * (distance / g.pinchDistance), MIN_SCALE, MAX_SCALE);
            const px = mid.x - (rect.left + rect.width / 2);
            const py = mid.y - (rect.top + rect.height / 2);
            const ratio = scale / current.scale;
            applyView({
                scale,
                x: px - (px - current.x) * ratio + (mid.x - g.pinchMid.x),
                y: py - (py - current.y) * ratio + (mid.y - g.pinchMid.y),
            });
            g.pinchMid = mid;
            g.moved = true;
            return;
        }

        if (!g.moved && Math.hypot(e.clientX - g.start.x, e.clientY - g.start.y) > DRAG_THRESHOLD) {
            g.moved = true;
        }
        if (!g.moved) return;

        const now = performance.now();
        const dt = Math.max(1, now - g.lastMove.time);
        // Smoothed velocity in px/ms, used for the throw on release.
        g.velocity = {
            x: 0.8 * ((e.clientX - g.lastMove.x) / dt) + 0.2 * g.velocity.x,
            y: 0.8 * ((e.clientY - g.lastMove.y) / dt) + 0.2 * g.velocity.y,
        };
        g.lastMove = { x: e.clientX, y: e.clientY, time: now };
        applyView({ ...current, x: current.x + (e.clientX - previous.x), y: current.y + (e.clientY - previous.y) });
    };

    const startInertia = () => {
        const g = gesture.current;
        let { x: vx, y: vy } = g.velocity;
        let last = performance.now();
        const step = (time: number) => {
            const dt = Math.min(32, time - last);
            last = time;
            const before = viewRef.current;
            applyView({ ...before, x: before.x + vx * dt, y: before.y + vy * dt });
            const after = viewRef.current;
            // Stop pushing against an edge.
            if (after.x === before.x) vx = 0;
            if (after.y === before.y) vy = 0;
            const decay = Math.pow(FRICTION, dt / 16);
            vx *= decay;
            vy *= decay;
            if (Math.hypot(vx, vy) > 0.02) {
                rafRef.current = requestAnimationFrame(step);
            } else {
                rafRef.current = null;
                setIsMoving(false);
            }
        };
        rafRef.current = requestAnimationFrame(step);
    };

    const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (!pointers.current.has(e.pointerId)) return;
        pointers.current.delete(e.pointerId);
        const g = gesture.current;

        if (pointers.current.size === 1) {
            // Pinch ended with one finger left: continue panning from it.
            const [remaining] = Array.from(pointers.current.values());
            g.lastMove = { x: remaining.x, y: remaining.y, time: performance.now() };
            g.velocity = { x: 0, y: 0 };
            return;
        }
        if (pointers.current.size > 0) return;

        const isCancel = e.type === "pointercancel";
        if (!g.moved && !g.pinched && !isCancel) {
            const now = performance.now();
            const tap = g.lastTap;
            const isDoubleTap = now - tap.time < DOUBLE_TAP_MS && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 30;
            if (isDoubleTap) {
                g.lastTap = { time: 0, x: 0, y: 0 };
                if (viewRef.current.scale > 1.05) resetView();
                else zoomAt(DOUBLE_TAP_SCALE, e.clientX, e.clientY);
                setIsMoving(false);
                return;
            }
            g.lastTap = { time: now, x: e.clientX, y: e.clientY };
            // A single click on the empty backdrop closes the viewer.
            if (!g.downOnImage) {
                close();
                return;
            }
        }

        const speed = Math.hypot(g.velocity.x, g.velocity.y);
        const stillMoving = performance.now() - g.lastMove.time < 80;
        if (g.moved && !g.pinched && !isCancel && stillMoving && speed > 0.1) {
            startInertia();
        } else {
            setIsMoving(false);
        }
    };

    /* ------------------------------------------------------------------ */
    /* Render                                                              */
    /* ------------------------------------------------------------------ */

    if (!activeImage) return null;

    const quarterTurn = Math.abs(Math.round(rotation / 90)) % 2 === 1;
    const activeIndex = queryset ? queryset.findIndex(({ id }) => id === activeImage.id) : -1;
    const percent = Math.round(view.scale * 100);
    const showSlider = !!queryset && slider;

    // Space the image may occupy. Kept symmetric so it stays centered.
    const sectionStyle = { "--reserved": showSlider ? "200px" : "110px" } as CSSProperties;

    // Rotated by 90°/270° the width/height limits swap.
    const imageLimits = quarterTurn
        ? "max-h-[calc(100vw-32px)] max-w-[calc(100vh-var(--reserved))] supports-[height:100dvh]:max-w-[calc(100dvh-var(--reserved))]"
        : "max-w-[calc(100vw-32px)] max-h-[calc(100vh-var(--reserved))] supports-[height:100dvh]:max-h-[calc(100dvh-var(--reserved))]";

    return (
        <div className="absolute inset-0 z-1000">
            <section
                id="images-slider-wrapper"
                style={sectionStyle}
                className={clsx(
                    "fixed inset-0 z-1000 overscroll-none animate-in fade-in duration-300",
                    BACKGROUNDS[background],
                )}
            >
                <div
                    ref={stageRef}
                    className={clsx(
                        "absolute inset-0 flex touch-none select-none items-center justify-center overflow-hidden [-webkit-touch-callout:none]",
                        isMoving ? "cursor-grabbing" : "cursor-grab",
                    )}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerEnd}
                    onPointerCancel={onPointerEnd}
                    onContextMenu={(e) => { if (!isAdmin) e.preventDefault(); }}
                >
                    {status === "loading" &&
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute size-9 animate-spin rounded-full border-[3px] border-white/25 border-t-white"
                        />}
                    {status === "error" &&
                        <div className="pointer-events-none absolute rounded-[5px] bg-black/70 px-3.5 py-2 text-white">
                            {t("magnifier_image_failed")}
                        </div>}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        key={activeImage.cdn}
                        ref={imgRef}
                        alt={activeImage.title || ""}
                        src={activeImage.cdn}
                        draggable={false}
                        className={clsx(
                            "h-auto w-auto origin-center rounded-[4px] object-contain will-change-transform",
                            "shadow-[0_10px_40px_rgba(0,0,0,0.5)]",
                            imageLimits,
                            // No easing while the pointer is driving the image, so it never lags behind.
                            isMoving ? "transition-none" : "transition-[transform,opacity] duration-200 ease-out",
                            status !== "loaded" && "opacity-0",
                        )}
                        style={{
                            transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale}) rotate(${rotation}deg)`,
                        }}
                        onLoad={() => setStatus("loaded")}
                        onError={() => setStatus("error")}
                    />
                </div>

                {showSlider &&
                    <ImagesMagnifierThumbnails images={queryset} activeId={activeImage.id} onSelect={setActiveImage} />}

                {info &&
                    <div className="pointer-events-none fixed bottom-[50px] z-2 flex w-full flex-col items-center justify-center gap-2.5 p-2.5 text-white">
                        {activeImage.title.length > 0 ? <div className={INFO_CARD}>{activeImage.title}</div> : null}
                        {activeImage.description && activeImage.description.trim().length > 0 ?
                            <div className={INFO_CARD}>{activeImage.description}</div> : null}
                        {activeImage.external ?
                            // Unsplash's and Pixabay's rules: credit the photographer and the site, with links
                            <div className={`${INFO_CARD} flex-wrap`}>
                                {t("magnifier_photo_by")}{" "}
                                <a href={activeImage.external.author_url} target="_blank" rel="noreferrer" className="underline">{activeImage.external.author}</a>
                                {" "}{t("magnifier_on")}{" "}
                                <a href={activeImage.external.page_url} target="_blank" rel="noreferrer" className="underline">{EXTERNAL_PROVIDER_NAMES[activeImage.external.provider]}</a>
                            </div>
                            : null}
                        {activeImage.source && activeImage.source.trim().length > 0 && isAdmin && !activeImage.external ?
                            <div className={INFO_CARD}>{t("magnifier_source")}:
                                <a href={activeImage.source} target="_blank" rel="noreferrer">{activeImage.source}</a>
                            </div>
                            : null}
                    </div>}

                <div className="fixed bottom-[15px] left-1/2 z-3 flex max-w-[calc(100vw-16px)] -translate-x-1/2 flex-wrap items-center justify-center gap-1 opacity-75 transition-opacity hover:opacity-100 min-[751px]:gap-2.5">
                    <div className={CONTROL_GROUP}>
                        <button type="button" className={CONTROL_BUTTON} onClick={() => setInfo(!info)} title={t(info ? "magnifier_hide_info" : "magnifier_show_info")}>
                            <RiInformationFill aria-hidden />
                        </button>
                        {queryset && queryset.length > 0 ?
                            <button type="button" className={CONTROL_BUTTON} onClick={() => setSlider(!slider)} title={t(slider ? "magnifier_hide_slider" : "magnifier_show_slider")}>
                                <RiImageLine aria-hidden />
                            </button>
                            : null}
                        {isAdmin && setUpdateImageModal ?
                            <button type="button" className={CONTROL_BUTTON} onClick={() => {
                                setUpdateImageModal({ isVisible: true, image: activeImage });
                                setActiveImage(null);
                            }} title={t("magnifier_edit")}>
                                <RiEditBoxLine aria-hidden />
                            </button>
                            : null}
                    </div>
                    <div className={CONTROL_GROUP}>
                        <button
                            type="button"
                            className={CONTROL_BUTTON}
                            onClick={() => setBackground(background === "bgBlur" ? "bgDark" : "bgBlur")}
                            title={t("magnifier_background")}
                        >
                            <RiContrast2Fill aria-hidden />
                        </button>
                        <button type="button" className={CONTROL_BUTTON} onClick={() => rotate(-1)} title={t("magnifier_rotate_left")}>
                            <RiAnticlockwiseLine aria-hidden />
                        </button>
                        <button type="button" className={CONTROL_BUTTON} onClick={() => rotate(1)} title={t("magnifier_rotate_right")}>
                            <RiClockwiseLine aria-hidden />
                        </button>
                    </div>
                    <div className={CONTROL_GROUP}>
                        <button type="button" className={CONTROL_BUTTON} onClick={() => zoomAt(view.scale / BUTTON_STEP)} title={t("magnifier_zoom_out")}>
                            <RiZoomOutLine aria-hidden />
                        </button>
                        <button
                            type="button"
                            className={clsx(CONTROL_BUTTON, "min-w-[56px] text-xs tabular-nums")}
                            onClick={resetView}
                            title={t("magnifier_reset_view")}
                        >
                            {percent}%
                        </button>
                        <button type="button" className={CONTROL_BUTTON} onClick={() => zoomAt(view.scale * BUTTON_STEP)} title={t("magnifier_zoom_in")}>
                            <RiZoomInLine aria-hidden />
                        </button>
                    </div>
                    {!!queryset &&
                        <div className={CONTROL_GROUP}>
                            <button type="button" className={CONTROL_BUTTON} onClick={() => handleImagesSlider("-")} title={t("magnifier_previous")}>
                                <RiArrowLeftLine aria-hidden />
                            </button>
                            {activeIndex !== -1 &&
                                <span className="min-w-[48px] bg-black px-1.5 text-center text-xs tabular-nums text-white">
                                    {activeIndex + 1} / {queryset.length}
                                </span>}
                            <button type="button" className={CONTROL_BUTTON} onClick={() => handleImagesSlider("+")} title={t("magnifier_next")}>
                                <RiArrowRightLine aria-hidden />
                            </button>
                        </div>
                    }
                    <div className={CONTROL_GROUP}>
                        <button type="button" className={CONTROL_BUTTON} onClick={close} title={t("magnifier_close")}>
                            <RiCloseLine aria-hidden />
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}
