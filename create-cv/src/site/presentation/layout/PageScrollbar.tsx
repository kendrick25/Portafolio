// Barra de scroll personalizada de la página (port de MILORD PageChrome + initScrollbar)
import { ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useRef } from "react";
import { useSiteContent } from "../../../cms/application";
import { maxPageScroll, usePageScrollFrame, scrollBehavior } from "../../../shared/presentation/hooks/scroll";

export function PageScrollbar() {
  const { theme } = useSiteContent();
  const w = theme.widget;
  const thumbRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  usePageScrollFrame(
    () => {
      const thumb = thumbRef.current;
      const track = trackRef.current;
      if (!thumb || !track) return;
      const trackH = track.getBoundingClientRect().height;
      const max = maxPageScroll();
      if (max <= 0) {
        thumb.style.height = "100%";
        thumb.style.transform = "none";
        return;
      }
      const pct = (window.scrollY || 0) / max;
      const minThumb =
        parseFloat(getComputedStyle(thumb).getPropertyValue("--sb-min-thumb")) ||
        40;
      const thumbH = Math.max(
        minThumb,
        trackH * (window.innerHeight / document.documentElement.scrollHeight)
      );
      thumb.style.height = `${thumbH}px`;
      thumb.style.transform = `translateY(${pct * (trackH - thumbH)}px)`;
    },
    { observeResize: true }
  );

  useEffect(() => {
    const thumb = thumbRef.current;
    const track = trackRef.current;
    if (!thumb || !track) return;

    let startY = 0;
    let startScroll = 0;
    const onMove = (e: PointerEvent) => {
      const trackH = track.getBoundingClientRect().height;
      const free = trackH - thumb.getBoundingClientRect().height;
      const max = maxPageScroll();
      if (free <= 0 || max <= 0) return;
      window.scrollTo({
        top: startScroll + ((e.clientY - startY) / free) * max,
        behavior: "instant",
      });
    };
    const onUp = (e: PointerEvent) => {
      thumb.classList.remove("is-dragging");
      try {
        thumb.releasePointerCapture(e.pointerId);
      } catch {
        /* noop */
      }
      thumb.removeEventListener("pointermove", onMove);
      thumb.removeEventListener("pointerup", onUp);
      thumb.removeEventListener("pointercancel", onUp);
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      startY = e.clientY;
      startScroll = window.scrollY || 0;
      thumb.classList.add("is-dragging");
      thumb.setPointerCapture(e.pointerId);
      thumb.addEventListener("pointermove", onMove);
      thumb.addEventListener("pointerup", onUp);
      thumb.addEventListener("pointercancel", onUp);
    };
    thumb.addEventListener("pointerdown", onDown);
    return () => {
      thumb.removeEventListener("pointerdown", onDown);
    };
  }, []);

  const step = (dir: number) => {
    const steps =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue(
          "--sb-page-step"
        )
      ) || 120;
    window.scrollBy({ top: dir * steps, behavior: scrollBehavior() });
  };

  return (
    <div
      className="pointer-events-none fixed top-16 right-1.5 bottom-4 z-40 flex w-[var(--sb-size,6px)] flex-col max-[641px]:hidden"
      aria-hidden="true"
      data-sb-hide-native
    >
      <button
        type="button"
        tabIndex={-1}
        onClick={() => step(-1)}
        aria-label="Desplazar arriba"
        className="pointer-events-auto flex h-[var(--sb-arrow,16px)] w-full shrink-0 cursor-pointer items-center justify-center border-none bg-transparent p-0"
        style={{ color: w.accent }}
      >
        <ChevronUp
          className="h-[var(--sb-arrow-icon,12px)] w-[var(--sb-arrow-icon,12px)] shrink-0"
          strokeWidth={Number(w ? 3 : 3)}
        />
      </button>
      <div ref={trackRef} className="relative min-h-0 flex-1 w-full">
        <span
          ref={thumbRef}
          className="pointer-events-auto absolute top-0 left-0 right-0 h-[40%] cursor-grab touch-none rounded-full will-change-transform"
          style={{
            background: `linear-gradient(180deg, ${w.progressFrom}, ${w.progressTo})`,
            "--sb-min-thumb": "24px",
          }}
        />
      </div>
      <button
        type="button"
        tabIndex={-1}
        onClick={() => step(1)}
        aria-label="Desplazar abajo"
        className="pointer-events-auto flex h-[var(--sb-arrow,16px)] w-full shrink-0 cursor-pointer items-center justify-center border-none bg-transparent p-0"
        style={{ color: w.accent }}
      >
        <ChevronDown
          className="h-[var(--sb-arrow-icon,12px)] w-[var(--sb-arrow-icon,12px)] shrink-0"
          strokeWidth={3}
        />
      </button>
    </div>
  );
}
