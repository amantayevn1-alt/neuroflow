"use client";

import { Play, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

export type RingVideo = { src: string; title: string; vertical: boolean };

/*
 * 3D-кольцо роликов (по мотивам «perspective ring»):
 * карточки стоят на цилиндре радиуса R, а камера находится В ЦЕНТРЕ цилиндра
 * (perspective = R), поэтому каждая карточка касается цилиндра и смотрит прямо в камеру.
 * Скошенный верх у боковых карточек — это перспектива, а не поворот.
 *
 * Всё рисуется на «холсте» фиксированного размера DESIGN_W × DESIGN_H в дизайн-пикселях,
 * а потом масштабируется одним transform под ширину блока.
 */
const DESIGN_W = 1172;
const DESIGN_H = 470;
const CARD_W = 176;
const CARD_H = 312;
const CARD_Y = 262; // центр карточки по вертикали
const HORIZON = CARD_Y + 300; // точка схода ниже карточек: камера чуть снизу
const R = 900; // радиус кольца = perspective
const N = 24; // карточек на кольце (ролики повторяются по кругу)
const STEP = 360 / N; // угловой шаг между карточками
const CULL = 44; // карточки дальше ±44° не рисуем — это задняя половина кольца
const SPEED = 5; // градусов в секунду

export function VideoRing({ videos, hint }: { videos: RingVideo[]; hint: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const shades = useRef<(HTMLSpanElement | null)[]>([]);
  const clips = useRef<(HTMLVideoElement | null)[]>([]);
  const [k, setK] = useState(0.6);
  const [open, setOpen] = useState<number | null>(null);
  const hovered = useRef(false);

  // Масштаб холста: k = ширина блока / DESIGN_W (не больше 1).
  // На телефоне не мельче 0.55 — кольцо обрезается по краям, зато ролики крупные.
  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth;
      setK(Math.min(1, Math.max(w / DESIGN_W, 0.55)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Вращение + отсечение + управление воспроизведением роликов
  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let phase = -STEP / 2;
    let last = 0;
    let frame = 0;
    let inView = false;

    const place = () => {
      for (let i = 0; i < N; i++) {
        const card = cards.current[i];
        const video = clips.current[i];
        if (!card) continue;
        // знаковый угол карточки относительно камеры, −180…180
        const a = ((((i * STEP + phase) % 360) + 540) % 360) - 180;
        if (Math.abs(a) > CULL) {
          card.style.visibility = "hidden";
          if (video && !video.paused) video.pause();
          continue;
        }
        card.style.visibility = "visible";
        const r = (a * Math.PI) / 180;
        const c = Math.cos(r);
        card.style.transform = `translate3d(${R * Math.sin(r)}px, 0, ${R * (1 - c)}px) rotateY(${-a}deg)`;
        // края кольца притушены, центр — самый яркий
        const shade = shades.current[i];
        if (shade) shade.style.opacity = String(Math.min(0.72, (1 - c) * 2.6));
        if (video && inView && !reduce && video.paused) video.play().catch(() => {});
      }
    };

    const tick = (t: number) => {
      const dt = last ? Math.min((t - last) / 1000, 0.1) : 0;
      last = t;
      if (!reduce && !hovered.current) phase -= SPEED * dt;
      place();
      frame = inView ? requestAnimationFrame(tick) : 0;
    };

    const io = new IntersectionObserver(([entry]) => {
      inView = entry?.isIntersecting ?? false;
      if (inView && !frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
      if (!inView) clips.current.forEach((v) => v && !v.paused && v.pause());
    });
    io.observe(el);
    const onVis = () => {
      last = 0; // вкладка вернулась из фона — без рывка
    };
    document.addEventListener("visibilitychange", onVis);
    place();

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      cancelAnimationFrame(frame);
    };
  }, []);

  const close = useCallback(() => setOpen(null), []);

  return (
    <>
      <div
        ref={outer}
        className="relative w-full overflow-hidden"
        style={{ height: DESIGN_H * k }}
        onPointerEnter={() => (hovered.current = true)}
        onPointerLeave={() => (hovered.current = false)}
      >
        <div
          className="absolute left-1/2 top-0"
          style={{
            width: DESIGN_W,
            height: DESIGN_H,
            transform: `translateX(-50%) scale(${k})`,
            transformOrigin: "50% 0",
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              perspective: `${R}px`,
              perspectiveOrigin: `${DESIGN_W / 2}px ${HORIZON}px`,
              transformStyle: "preserve-3d",
            }}
          >
            {Array.from({ length: N }, (_, i) => {
              const v = videos[i % videos.length];
              return (
                <button
                  key={i}
                  ref={(node) => {
                    cards.current[i] = node;
                  }}
                  type="button"
                  onClick={() => setOpen(i % videos.length)}
                  aria-label={`Смотреть ролик: ${v.title}`}
                  className="group absolute overflow-hidden rounded-[14px] bg-[#0d1117] [backface-visibility:hidden] will-change-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-soft"
                  style={{
                    left: DESIGN_W / 2,
                    top: CARD_Y,
                    width: CARD_W,
                    height: CARD_H,
                    margin: `${-CARD_H / 2}px 0 0 ${-CARD_W / 2}px`,
                    visibility: "hidden",
                    boxShadow: "0 24px 46px rgba(0,0,0,.6), 0 3px 8px rgba(0,0,0,.5)",
                  }}
                >
                  {/* фон для горизонтальных роликов */}
                  {!v.vertical ? (
                    <span className="absolute inset-0 bg-gradient-to-b from-[#1b2540] via-[#0d1322] to-[#1a1233]" aria-hidden="true" />
                  ) : null}
                  <video
                    ref={(node) => {
                      clips.current[i] = node;
                    }}
                    src={`${v.src}#t=0.1`}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    tabIndex={-1}
                    className={`absolute inset-0 h-full w-full ${v.vertical ? "object-cover" : "object-contain"}`}
                  />
                  <span
                    ref={(node) => {
                      shades.current[i] = node;
                    }}
                    className="pointer-events-none absolute inset-0 bg-[#05070d]"
                    aria-hidden="true"
                  />
                  <span
                    className="pointer-events-none absolute inset-0 rounded-[14px] shadow-[inset_0_0_0_1px_rgba(255,255,255,.15),inset_0_16px_30px_rgba(255,255,255,.05)]"
                    aria-hidden="true"
                  />
                  <span
                    className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-black/80 to-transparent px-3 pb-3 pt-10 text-left text-[13px] font-semibold text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    aria-hidden="true"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#0a1640]">
                      <Play className="h-3.5 w-3.5 translate-x-px" fill="currentColor" />
                    </span>
                    {v.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        {/* мягкое затемнение по краям, чтобы кольцо уходило в фон */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-[12%] bg-gradient-to-r from-bg to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-[12%] bg-gradient-to-l from-bg to-transparent"
          aria-hidden="true"
        />
      </div>
      <p className="mt-2 text-center text-sm text-subtle">{hint}</p>

      {open !== null ? <VideoLightbox video={videos[open]} onClose={close} /> : null}
    </>
  );
}

/** Просмотр ролика со звуком поверх страницы */
function VideoLightbox({ video, onClose }: { video: RingVideo; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      prev?.focus();
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div className="relative" onClick={(e) => e.stopPropagation()}>
        <video
          src={video.src}
          controls
          autoPlay
          playsInline
          className={`rounded-2xl bg-black shadow-2xl ${
            video.vertical ? "max-h-[86vh] w-auto max-w-[92vw]" : "max-h-[80vh] w-[min(92vw,1100px)]"
          }`}
        />
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Закрыть видео"
          className="absolute -right-3 -top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#0a1640] shadow-lg transition-transform hover:scale-105"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
