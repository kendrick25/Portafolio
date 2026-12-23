// Listas flotantes ancladas a un botón (Select, selector de iconos).
import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

/** ¿Se abre hacia arriba? Solo si debajo no cabe y encima hay más sitio */
export function opensUpward(anchor: DOMRect, height: number, margin: number): boolean {
  const below = window.innerHeight - anchor.bottom - margin;
  return below < height && anchor.top - margin > below;
}

/**
 * Mantiene la lista en su sitio mientras está abierta (al redimensionar y al desplazar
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
