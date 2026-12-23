// Chrome de página estilo MILORD: barra de scroll (header) + índice de secciones (derecha)
import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useSiteContent } from "../../../cms/application";
import { withAlpha } from "../../../shared/application/theme/colorUtils";
import { useActiveSection } from "../useActiveSection";
import { goHome, onSectionLinkClick } from "../navigate";
import { visibleNav } from "../../domain/sectionOrder";
import { pageScrollProgress, usePageScrollFrame } from "../../../shared/presentation/hooks/scroll";

/** Barra fina de progreso de scroll en el borde superior del header (continua, sin transition). */
export function ScrollProgress() {
  const { theme } = useSiteContent();
  const w = theme.widget;
  const fillRef = useRef<HTMLDivElement>(null);

  usePageScrollFrame(() => {
    if (fillRef.current) {
      fillRef.current.style.transform = `scaleX(${pageScrollProgress()})`;
    }
  });

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5"
      aria-hidden="true"
    >
      <div
        ref={fillRef}
        // Escala inicial inline: la clase `scale-x-0` de Tailwind 4 usa la propiedad
        // `scale`, que se multiplica con este `transform` y dejaba la barra a 0
        className="h-full w-full origin-left will-change-transform"
        style={{
          transform: "scaleX(0)",
          background: `linear-gradient(90deg, ${w.progressFrom}, ${w.progressTo})`,
        }}
      />
    </div>
  );
}

/** Volver arriba, con anillo de progreso. Solo tras bajar 400px (invisible = fuera del Tab) */
const TopButton = ({ ring, shown, className }: { ring: number; shown: boolean; className: string }) => {
  const { theme } = useSiteContent();
  const { accent, topBg } = theme.widget;
  return (
    <button
      type="button"
      onClick={() => goHome()}
      aria-label="Volver arriba"
      title="Volver arriba"
      className={`grid cursor-pointer place-items-center rounded-full border-none p-0 transition-[opacity,visibility] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 ${
        shown ? "visible opacity-100" : "invisible opacity-0"
      } ${className}`}
      style={{ backgroundColor: topBg }}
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
      <ArrowUp aria-hidden="true" className="relative size-[44%]" strokeWidth={2.5} style={{ color: accent }} />
    </button>
  );
};

/**
 * Índice de secciones (widget derecho) — port de data-mc-sectiondots de MILORD.
 * Puntos a la derecha, etiqueta al hover, scrollspy al 50% del viewport,
 * botón volver arriba con anillo de progreso circular.
 */
export function RightWidget() {
  const { content, theme } = useSiteContent();
  const items = visibleNav(content).filter((n) => n.href?.startsWith("#"));
  const activeId = useActiveSection(items.map((n) => n.href));
  const [scrolling, setScrolling] = useState(false);
  const [ring, setRing] = useState(0);
  const [showTop, setShowTop] = useState(false);

  const stopTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(stopTimer.current), []);

  usePageScrollFrame(() => {
    setRing(pageScrollProgress());
    setShowTop(window.scrollY > 400);

    setScrolling(true);
    clearTimeout(stopTimer.current);
    stopTimer.current = setTimeout(() => setScrolling(false), 400);
  });

  if (!items.length) return null;

  const w = theme.widget;
  const accent = w.accent;

  return (
    <>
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
              aria-current={isActive ? "true" : undefined}
              className="group/dot relative grid h-5 w-8 place-items-center no-underline focus-visible:outline-2 focus-visible:outline-offset-2"
              onClick={onSectionLinkClick}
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
                className="block size-2.5 rounded-full border-2 transition-[background-color,box-shadow] duration-200"
                style={{
                  borderColor: accent,
                  backgroundColor: isActive ? accent : "transparent",
                  boxShadow: isActive
                    ? `0 0 0 3px ${withAlpha(accent, 0.27)}`
                    : "none",
                }}
              />
            </a>
          );
        })}

        <TopButton ring={ring} shown={showTop} className="relative mt-1.5 size-8" />
      </nav>
      {/* En móvil no hay sitio para el índice, pero la página es larga: queda el botón */}
      <TopButton
        ring={ring}
        shown={showTop}
        className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 size-11 shadow-md min-[962px]:hidden"
      />
    </>
  );
}
