"use client";

import { useEffect, useRef } from "react";

/**
 * Мягкое свечение, которое плавно следует за курсором по всей странице.
 * Два слоя: большой ореол чуть отстаёт, яркое ядро держится ближе к курсору.
 * Только для мыши (на сенсорных экранах не показывается), выключено при
 * prefers-reduced-motion. Не перехватывает клики, анимирует только transform и opacity.
 */
export function CursorGlow() {
  const halo = useRef<HTMLDivElement>(null);
  const core = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const haloEl = halo.current;
    const coreEl = core.current;
    if (!fine || reduce || !haloEl || !coreEl) return;

    let tx = 0;
    let ty = 0;
    let hx = 0;
    let hy = 0;
    let cx = 0;
    let cy = 0;
    let frame = 0;
    let shown = false;

    const place = () => {
      haloEl.style.transform = `translate3d(${hx}px, ${hy}px, 0)`;
      coreEl.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    };

    const setVisible = (visible: boolean) => {
      shown = visible;
      haloEl.style.opacity = visible ? "1" : "0";
      coreEl.style.opacity = visible ? "1" : "0";
    };

    const tick = () => {
      hx += (tx - hx) * 0.12;
      hy += (ty - hy) * 0.12;
      cx += (tx - cx) * 0.3;
      cy += (ty - cy) * 0.3;
      place();
      const moving = Math.abs(tx - hx) + Math.abs(ty - hy) > 0.3;
      frame = moving ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        // Первое появление — сразу под курсором, без «прилёта» из угла
        hx = cx = tx;
        hy = cy = ty;
        place();
        setVisible(true);
      }
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const hide = () => setVisible(false);
    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget) hide();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerout", onOut);
    window.addEventListener("blur", hide);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onOut);
      window.removeEventListener("blur", hide);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden mix-blend-screen">
      <div
        ref={halo}
        className="absolute left-0 top-0 -ml-[260px] -mt-[260px] h-[520px] w-[520px] rounded-full opacity-0 transition-opacity duration-500 will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgb(59 130 246 / 0.16) 0%, rgb(139 92 246 / 0.09) 38%, transparent 70%)",
        }}
      />
      <div
        ref={core}
        className="absolute left-0 top-0 -ml-[70px] -mt-[70px] h-[140px] w-[140px] rounded-full opacity-0 transition-opacity duration-300 will-change-transform"
        style={{
          background: "radial-gradient(circle, rgb(147 197 253 / 0.2) 0%, rgb(96 165 250 / 0.08) 45%, transparent 70%)",
        }}
      />
    </div>
  );
}
