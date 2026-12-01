// Barra de scroll personalizada de la página (port de MILORD PageChrome + initScrollbar)
import { ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useRef } from "react";
import { useContent } from "../../content/ContentContext";
import { resolveTheme } from "../../content/theme";

export function PageScrollbar() {
  const { content } = useContent();
  const theme = resolveTheme(content.theme);
  const w = theme.widget;
  const thumbRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const thumb = thumbRef.current;
    const track = trackRef.current;
    if (!thumb || !track) return;

    let ticking = false;
    const update = () => {
      ticking = false;
      const trackH = track.getBoundingClientRect().height;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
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
        trackH * (window.innerHeight / doc.scrollHeight)
      );
      thumb.style.height = `${thumbH}px`;
      thumb.style.transform = `translateY(${pct * (trackH - thumbH)}px)`;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    update();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(update);
      ro.observe(document.documentElement);
      return () => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", update);
        ro.disconnect();
      };
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    const thumb = thumbRef.current;
    const track = trackRef.current;
    if (!thumb || !track) return;

    let startY = 0;
    let startScroll = 0;
    const onMove = (e) => {
      const trackH = track.getBoundingClientRect().height;
      const free = trackH - thumb.getBoundingClientRect().height;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (free <= 0 || max <= 0) return;
      window.scrollTo({
        top: startScroll + ((e.clientY - startY) / free) * max,
        behavior: "instant",
      });
    };
    const onUp = (e) => {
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
    const onDown = (e) => {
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

  const step = (dir) => {
    const steps =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue(
          "--sb-page-step"
        )
      ) || 120;
    window.scrollBy({ top: dir * steps, behavior: "smooth" });
  };

  return (
    <div
      className="pointer-events-none fixed top-16 right-1.5 bottom-4 z-40 flex w-[var(--sb-size,6px)] flex-col max-[641px]:hidden"
      aria-hidden="true"
      data-sb-custom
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
