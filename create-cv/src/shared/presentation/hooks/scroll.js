import { useEffect, useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "./motion";

/** "smooth" salvo que el usuario pida reducir movimiento (la regla CSS global no cubre scroll por JS) */
export function scrollBehavior() {
  return prefersReducedMotion() ? "auto" : "smooth";
}

/** Desplazamiento máximo de la página en px */
export function maxPageScroll() {
  return document.documentElement.scrollHeight - window.innerHeight;
}

/** Progreso de scroll de la página, 0…1 */
export function pageScrollProgress() {
  const max = maxPageScroll();
  return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
}

/**
 * Ejecuta `onFrame` como máximo una vez por frame en scroll/resize de la
 * página (y al montar). Siempre usa la versión más reciente del callback.
 * @param {() => void} onFrame
 * @param {{ observeResize?: boolean }} [options] observeResize: también al cambiar el alto del documento
 */
export function usePageScrollFrame(onFrame, { observeResize = false } = {}) {
  const callback = useRef(onFrame);
  useLayoutEffect(() => {
    callback.current = onFrame;
  });

  useEffect(() => {
    let frame = 0;
    const run = () => {
      frame = 0;
      callback.current();
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(run);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer =
      observeResize && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(schedule)
        : null;
    observer?.observe(document.documentElement);
    run();

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer?.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [observeResize]);
}

/* Contador global: varios overlays (menú, modal, lightbox, panel) pueden
   bloquear a la vez; solo el último en cerrarse restaura el body. */
let activeLocks = 0;
let savedOverflow = "";

/** Bloquea el scroll de la página mientras `active` sea true */
export function useBodyScrollLock(active = true) {
  useEffect(() => {
    if (!active) return;
    const { body } = document;
    if (activeLocks === 0) {
      savedOverflow = body.style.overflow;
      body.style.overflow = "hidden";
    }
    activeLocks += 1;
    return () => {
      activeLocks -= 1;
      if (activeLocks === 0) body.style.overflow = savedOverflow;
    };
  }, [active]);
}
