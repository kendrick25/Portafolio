// Reordenar listas del panel: arrastrar desde el asa o, con el asa enfocada, flechas del teclado.
import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from "react";

/** Copia de `list` con el elemento `from` movido a la posición `to` */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  const moved = next.splice(from, 1);
  next.splice(to, 0, ...moved);
  return next;
}

const KEY_DELTA: Record<string, number> = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 };

/**
 * Estado de arrastre de una lista. Solo la fila cuya asa se pulsó es `draggable`:
 * así arrastrar dentro de un input selecciona texto en vez de mover la fila.
 */
export function useReorder<T>(items: readonly T[], onChange: (next: T[]) => void) {
  const [armed, setArmed] = useState<number | null>(null); // asa pulsada
  const [from, setFrom] = useState<number | null>(null); // fila arrastrada
  const [over, setOver] = useState<number | null>(null); // fila bajo el cursor
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  const handles = useRef<(HTMLButtonElement | null)[]>([]);

  // Tras mover con el teclado, el foco sigue al elemento en su nueva posición
  useEffect(() => {
    if (focusIndex == null) return;
    handles.current[focusIndex]?.focus();
    setFocusIndex(null);
  }, [focusIndex]);

  const move = (a: number, b: number) => {
    if (a === b || b < 0 || b >= items.length) return false;
    onChange(moveItem(items, a, b));
    return true;
  };

  const reset = () => {
    setArmed(null);
    setFrom(null);
    setOver(null);
  };

  const handleProps = (index: number, name: string) => ({
    ref: (el: HTMLButtonElement | null) => {
      handles.current[index] = el;
    },
    onPointerDown: () => setArmed(index),
    onPointerUp: () => setArmed(null),
    onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => {
      const delta = KEY_DELTA[e.key];
      if (!delta) return;
      e.preventDefault();
      if (move(index, index + delta)) setFocusIndex(index + delta);
    },
    "aria-label": `Reordenar ${name} (${index + 1} de ${items.length}): arrastra o usa las flechas`,
  });

  const rowProps = (index: number) => ({
    draggable: armed === index,
    onDragStart: (e: DragEvent) => {
      setFrom(index);
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", String(index));
    },
    onDragOver: (e: DragEvent) => {
      if (from === null) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      if (over !== index) setOver(index);
    },
    onDrop: (e: DragEvent) => {
      if (from === null) return;
      e.preventDefault();
      move(from, index);
      reset();
    },
    onDragEnd: reset,
  });

  /** Clases de estado: fila arrastrada (atenuada) y destino (resaltado) */
  const rowClass = (index: number) =>
    from === index ? "opacity-40" : from !== null && over === index ? "!border-cyan-400 bg-cyan-500/10" : "";

  return { handleProps, rowProps, rowClass, move };
}
