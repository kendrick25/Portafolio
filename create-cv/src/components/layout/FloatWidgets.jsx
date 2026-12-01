// Chrome de página estilo MILORD: barra de scroll (header) + índice de secciones (derecha)
import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useContent } from "../../content/ContentContext";
import { resolveTheme } from "../../content/theme";

/** Barra fina de progreso de scroll en el borde superior del header (continua, sin transition). */
export function ScrollProgress() {
  const { content } = useContent();
  const theme = resolveTheme(content.theme);
  const w = theme.widget;
  const fillRef = useRef(null);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const el = fillRef.current;
      if (!el) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      el.style.width = `${pct}%`;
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
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1"
      aria-hidden="true"
    >
      <div
        ref={fillRef}
        className="h-full w-0 will-change-[width]"
        style={{
          background: `linear-gradient(90deg, ${w.progressFrom}, ${w.progressTo})`,
        }}
      />
    </div>
  );
}

/**
 * Índice de secciones (widget derecho) — port de data-mc-sectiondots de MILORD.
 * Puntos a la derecha, etiqueta al hover, scrollspy al 50% del viewport,
 * botón volver arriba con anillo de progreso circular.
 */
export function RightWidget() {
  const { content } = useContent();
  const theme = resolveTheme(content.theme);
  const items = (content.nav || []).filter((n) => n?.href?.startsWith("#"));
  const [activeId, setActiveId] = useState(items[0]?.href || "");
  const [scrolling, setScrolling] = useState(false);
  const [ring, setRing] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    if (!items.length) return;
    let ticking = false;
    let stopTimer = null;

    const update = () => {
      ticking = false;
      const edge = window.scrollY + window.innerHeight * 0.5;
      let cur = items[0]?.href || "";
      items.forEach((n) => {
        const el = document.querySelector(n.href);
        if (!el) return;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= edge) cur = n.href;
      });
      setActiveId(cur);

      const max = document.documentElement.scrollHeight - window.innerHeight;
      setRing(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      setShowTop(window.scrollY > 400);

      setScrolling(true);
      if (stopTimer) clearTimeout(stopTimer);
      stopTimer = setTimeout(() => setScrolling(false), 400);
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
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
      if (stopTimer) clearTimeout(stopTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.map((i) => i.href).join("|")]);

  if (!items.length) return null;

  const w = theme.widget;
  const accent = w.accent;

  return (
    <nav
      aria-label="Secciones de la página"
      className="fixed top-1/2 right-[calc(clamp(0.8rem,3vw,1.25rem)+1.25rem)] z-40 flex -translate-y-1/2 flex-col items-center gap-3 transition-opacity duration-300 max-[961px]:hidden"
      style={{ opacity: scrolling ? 1 : 0.35 }}
      onMouseEnter={(e) => {
        e.currentTarget.style.opacity = "1";
      }}
      onMouseLeave={(e) => {
        if (!scrolling) e.currentTarget.style.opacity = "0.35";
      }}
    >
      {items.map((n) => {
        const isActive = activeId === n.href;
        return (
          <a
            key={n.href}
            href={n.href}
            className="group/dot relative grid h-5 w-8 place-items-center no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            onClick={(e) => {
              e.preventDefault();
              const el = document.querySelector(n.href);
              if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            {/* Etiqueta al hover / activa */}
            <span
              className="pointer-events-none absolute right-full mr-2.5 text-[0.68rem] font-bold tracking-wider whitespace-nowrap uppercase opacity-0 transition-opacity duration-200 group-hover/dot:opacity-100"
              style={{ color: isActive ? accent : w.label || theme.page.text }}
            >
              {n.label}
            </span>
            <span
              aria-hidden="true"
              className="block size-2.5 rounded-full border-2 transition-all duration-200"
              style={{
                borderColor: accent,
                backgroundColor: isActive ? accent : "transparent",
                boxShadow: isActive
                  ? `0 0 0 3px ${accent}44`
                  : "none",
              }}
            />
          </a>
        );
      })}

      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Volver arriba"
        title="Volver arriba"
        className="relative mt-1.5 grid size-8 cursor-pointer place-items-center rounded-full border-none p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
        style={{ backgroundColor: w.topBg }}
      >
        <svg
          className="pointer-events-none absolute inset-0 size-full -rotate-90"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="16"
            cy="16"
            r="15"
            stroke={accent}
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="94.2"
            strokeDashoffset={94.2 * (1 - ring)}
          />
        </svg>
        <ArrowUp
          aria-hidden="true"
          className="relative size-3.5"
          strokeWidth={2.5}
          style={{ color: accent }}
        />
      </button>
    </nav>
  );
}
