// Área con scroll y barra propia (port de MILORD admin/shared/ScrollArea.tsx).
// La barra nativa se oculta y se dibuja una fina con flechas, FUERA del contenido, en su
// propia columna (vertical) o fila (horizontal). Así se ve igual en todos los navegadores y
// no depende de cómo Chromium pinta ::-webkit-scrollbar (a veces solo al pasar el ratón).
// Estilo: variables --sb-* de styles/scrollbars.css. El elemento con scroll sigue siendo el
// interno (`scrollRef`), así que sticky y el scroll programático no cambian.
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ElementType,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, type LucideIcon } from "lucide-react";

const sbVar = (el: Element, name: string, fallback: number) =>
  parseFloat(getComputedStyle(el).getPropertyValue(name)) || fallback;

interface Axis {
  size: "clientHeight" | "clientWidth";
  total: "scrollHeight" | "scrollWidth";
  pos: "scrollTop" | "scrollLeft";
  client: "clientY" | "clientX";
  start: "top" | "left";
  overflow: string;
  Prev: LucideIcon;
  Next: LucideIcon;
  prevLabel: string;
  nextLabel: string;
}

/** Propiedades del DOM según el eje */
const AXES: Record<"x" | "y", Axis> = {
  y: {
    size: "clientHeight",
    total: "scrollHeight",
    pos: "scrollTop",
    client: "clientY",
    start: "top",
    overflow: "overflow-y-auto",
    Prev: ChevronUp,
    Next: ChevronDown,
    prevLabel: "Subir",
    nextLabel: "Bajar",
  },
  x: {
    size: "clientWidth",
    total: "scrollWidth",
    pos: "scrollLeft",
    client: "clientX",
    start: "left",
    overflow: "overflow-x-auto",
    Prev: ChevronLeft,
    Next: ChevronRight,
    prevLabel: "Desplazar a la izquierda",
    nextLabel: "Desplazar a la derecha",
  },
};

type ScrollAreaProps = {
  children: ReactNode;
  axis?: "y" | "x";
  as?: ElementType;
  className?: string;
  outerClassName?: string;
  scrollRef?: Ref<HTMLElement>;
} & Omit<HTMLAttributes<HTMLElement>, "className" | "children">;

/**
 *   `className`: clases del elemento que hace scroll (relleno, layout del contenido)
 *   `outerClassName`: clases del contenedor exterior (alto, flex-1, márgenes)
 *   `as`: etiqueta del elemento con scroll (p. ej. "nav"); el resto de props van a él
 */
export function ScrollArea({
  children,
  axis = "y",
  as: Tag = "div",
  className = "",
  outerClassName = "",
  scrollRef: externalRef,
  ...rest
}: ScrollAreaProps) {
  const a = AXES[axis];
  const vertical = axis === "y";
  const scrollRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState({ visible: false, offset: 0, length: 0 });
  const drag = useRef<{ start: number; startScroll: number } | null>(null);

  const setRefs = useCallback(
    (node: HTMLElement | null) => {
      scrollRef.current = node;
      if (typeof externalRef === "function") externalRef(node);
      else if (externalRef) externalRef.current = node;
    },
    [externalRef]
  );

  const update = useCallback(() => {
    const el = scrollRef.current;
    const track = trackRef.current;
    if (!el || !track) return;
    const size = el[a.size];
    const total = el[a.total];
    if (total <= size + 1) {
      setBar((b) => (b.visible ? { visible: false, offset: 0, length: 0 } : b));
      return;
    }
    const trackLen = track[a.size];
    const length = Math.max(sbVar(el, "--sb-min-thumb", 24), (size / total) * trackLen);
    const offset = (el[a.pos] / (total - size)) * (trackLen - length);
    setBar((prev) =>
      prev.visible && Math.abs(prev.offset - offset) < 0.5 && Math.abs(prev.length - length) < 0.5
        ? prev
        : { visible: true, offset, length }
    );
  }, [a]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    const observeChildren = () => Array.from(el.children).forEach((c) => ro?.observe(c));
    ro?.observe(el);
    if (trackRef.current) ro?.observe(trackRef.current);
    observeChildren();
    // Contenido que cambia (otra pestaña, filas nuevas): vuelve a observar y recalcula
    const mo =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(() => {
            observeChildren();
            update();
          })
        : null;
    mo?.observe(el, { childList: true, subtree: true });
    return () => {
      el.removeEventListener("scroll", update);
      ro?.disconnect();
      mo?.disconnect();
    };
  }, [update]);

  const onThumbPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { start: e[a.client], startScroll: el[a.pos] };
  };
  const onThumbPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    const track = trackRef.current;
    if (!drag.current || !el || !track) return;
    const ratio = (el[a.total] - el[a.size]) / Math.max(1, track[a.size] - bar.length);
    el[a.pos] = drag.current.startScroll + (e[a.client] - drag.current.start) * ratio;
  };
  const endDrag = () => {
    drag.current = null;
  };
  // Clic en el carril: avanza o retrocede una página hacia ese punto
  const onTrackPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    const track = trackRef.current;
    if (!el || !track || e.target !== track) return;
    const at = e[a.client] - track.getBoundingClientRect()[a.start];
    const page = at < bar.offset ? -el[a.size] : el[a.size];
    el.scrollBy({ [a.start]: page, behavior: "smooth" });
  };
  const scrollStep = (dir: number) => {
    const el = scrollRef.current;
    if (el) el.scrollBy({ [a.start]: dir * sbVar(el, "--sb-step", 48), behavior: "smooth" });
  };

  const arrowBtn = vertical
    ? "flex h-(--sb-arrow) w-full shrink-0 items-center justify-center text-(--sb-color-solid)"
    : "flex w-(--sb-arrow) h-full shrink-0 items-center justify-center text-(--sb-color-solid)";
  const arrowIcon = "size-(--sb-arrow-icon) shrink-0 [stroke-width:var(--sb-arrow-stroke)]";
  const { Prev, Next } = a;

  return (
    <div
      className={`flex min-h-0 min-w-0 gap-(--sb-gap) ${vertical ? "flex-row" : "flex-col"} ${outerClassName}`.trim()}
    >
      <Tag
        ref={setRefs}
        {...rest}
        className={`min-h-0 min-w-0 flex-1 ${a.overflow} scrollbar-none ${className}`.trim()}
      >
        {children}
      </Tag>

      {/* Barra propia: columna (o fila) fuera del contenido; solo se ve si hay scroll */}
      <div
        aria-hidden="true"
        className={`flex shrink-0 ${
          vertical ? "w-(--sb-size) flex-col" : "h-(--sb-size) flex-row"
        } ${bar.visible ? "" : "invisible"}`}
      >
        <button type="button" tabIndex={-1} className={arrowBtn} onClick={() => scrollStep(-1)} title={a.prevLabel}>
          <Prev className={arrowIcon} />
        </button>
        <div
          ref={trackRef}
          className="relative min-h-0 min-w-0 flex-1 cursor-pointer bg-(--sb-track)"
          onPointerDown={onTrackPointerDown}
        >
          <div
            className={`absolute cursor-grab touch-none rounded-(--sb-radius) [background:var(--sb-color)] active:cursor-grabbing ${
              vertical
                ? "inset-x-[calc(var(--sb-thumb-inset)/2)]"
                : "inset-y-[calc(var(--sb-thumb-inset)/2)]"
            }`}
            style={
              vertical
                ? { top: bar.offset, height: bar.length }
                : { left: bar.offset, width: bar.length }
            }
            onPointerDown={onThumbPointerDown}
            onPointerMove={onThumbPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          />
        </div>
        <button type="button" tabIndex={-1} className={arrowBtn} onClick={() => scrollStep(1)} title={a.nextLabel}>
          <Next className={arrowIcon} />
        </button>
      </div>
    </div>
  );
}
