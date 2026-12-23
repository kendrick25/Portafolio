// Listas flotantes ancladas a un botón (Select, selector de iconos).
import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { prefersReducedMotion } from "./motion";

/** Alto máximo de una lista flotante, y su distancia mínima al borde de la ventana (px) */
export const LIST_MAX_HEIGHT = 400;
export const LIST_MARGIN = 12;
/** Al subir el botón queda al menos esto por encima (la barra del sitio es fija) */
const KEEP_ABOVE = 88;

/** Contenedores con desplazamiento vertical de un elemento, de dentro afuera; al final, la página */
function verticalScrollers(element: HTMLElement): HTMLElement[] {
  const found: HTMLElement[] = [];
  for (let node: HTMLElement | null = element; node && node !== document.body; node = node.parentElement) {
    const { overflowY, position } = getComputedStyle(node);
    // `overflow-x: auto` también da `overflow-y: auto`: solo cuentan los que se desplazan
    if (/auto|scroll/.test(overflowY) && node.scrollHeight > node.clientHeight + 1) found.push(node);
    // Dentro de un panel o modal fijo, mover la página no lo mueve
    if (position === "fixed") return found;
  }
  return [...found, document.documentElement];
}

/**
 * Las listas se abren siempre hacia abajo: si no caben, sube lo que contiene al botón. Al final
 * del contenido, donde ya no hay más que desplazar, añade el espacio que falte mientras la lista
 * está abierta. Devuelve cómo quitarlo.
 */
function makeRoomBelow(anchor: HTMLElement, list: HTMLElement): (() => void) | undefined {
  const box = anchor.getBoundingClientRect();
  const wanted = Math.min(LIST_MAX_HEIGHT, list.scrollHeight + 2) + LIST_MARGIN;
  let missing = Math.min(wanted - (window.innerHeight - box.bottom), box.top - KEEP_ABOVE);
  if (missing <= 0) return undefined;

  const scrollers = verticalScrollers(anchor);
  const behavior = prefersReducedMotion() ? "instant" : "smooth";
  let restore: (() => void) | undefined;
  scrollers.forEach((scroller, i) => {
    if (missing <= 0) return;
    let left = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop;
    if (i === scrollers.length - 1 && left < missing) {
      const padded = scroller === document.documentElement ? document.body : scroller;
      const before = padded.style.paddingBottom;
      const current = Number.parseFloat(getComputedStyle(padded).paddingBottom) || 0;
      padded.style.paddingBottom = `${current + Math.ceil(missing - left)}px`;
      restore = () => {
        padded.style.paddingBottom = before;
      };
      left = missing;
    }
    const step = Math.min(left, missing);
    if (step > 0) scroller.scrollTo({ top: scroller.scrollTop + step, behavior });
    missing -= step;
  });
  return restore;
}

/**
 * Hace sitio debajo del botón al abrir la lista, la mantiene en su sitio mientras está abierta (al redimensionar y al desplazar
 * cualquier contenedor) y avisa cuando se pulsa fuera.
 * @param position coloca la lista; se repite si cambia `content` (lo que determina su tamaño)
 * @param closeOnFocusOut también avisa si el foco sale con Tab
 */
export function useAnchored({
  open,
  anchorRef,
  listRef,
  position,
  onLeave,
  content,
  closeOnFocusOut = false,
}: {
  open: boolean;
  anchorRef: RefObject<HTMLElement | null>;
  listRef: RefObject<HTMLElement | null>;
  /** Estable entre renders (useCallback) */
  position: () => void;
  onLeave: () => void;
  content?: unknown;
  closeOnFocusOut?: boolean;
}): void {
  const leaveRef = useRef(onLeave);
  useLayoutEffect(() => {
    leaveRef.current = onLeave;
  });

  useLayoutEffect(() => {
    if (open) position();
  }, [open, position, content]);

  // Tras colocarla: su alto depende del ancho que recibe
  useEffect(() => {
    if (!open) return undefined;
    let restore: (() => void) | undefined;
    const frame = requestAnimationFrame(() => {
      if (anchorRef.current && listRef.current) restore = makeRoomBelow(anchorRef.current, listRef.current);
    });
    return () => {
      cancelAnimationFrame(frame);
      restore?.();
    };
  }, [open, anchorRef, listRef]);

  useEffect(() => {
    if (!open) return undefined;
    const check = (e: Event) => {
      const target = e.target as Node;
      if (!anchorRef.current?.contains(target) && !listRef.current?.contains(target)) leaveRef.current();
    };
    document.addEventListener("pointerdown", check, true);
    if (closeOnFocusOut) document.addEventListener("focusin", check);
    window.addEventListener("resize", position);
    // En captura: también el desplazamiento de los contenedores
    window.addEventListener("scroll", position, { capture: true, passive: true });
    return () => {
      document.removeEventListener("pointerdown", check, true);
      document.removeEventListener("focusin", check);
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, { capture: true });
    };
  }, [open, position, anchorRef, listRef, closeOnFocusOut]);
}
