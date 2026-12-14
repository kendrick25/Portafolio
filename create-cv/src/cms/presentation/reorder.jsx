// Reordenar listas del panel: arrastrar desde el asa o, con el asa enfocada, flechas del teclado.
import { useEffect, useRef, useState } from "react";
import { GripVertical } from "lucide-react";

/** Copia de `list` con el elemento `from` movido a la posición `to` */
export function moveItem(list, from, to) {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

const KEY_DELTA = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 };

/**
 * Estado de arrastre de una lista. Solo la fila cuya asa se pulsó es `draggable`:
 * así arrastrar dentro de un input selecciona texto en vez de mover la fila.
 */
export function useReorder(items, onChange) {
  const [armed, setArmed] = useState(null); // asa pulsada
  const [from, setFrom] = useState(null); // fila arrastrada
  const [over, setOver] = useState(null); // fila bajo el cursor
  const [focusIndex, setFocusIndex] = useState(null);
  const handles = useRef([]);

  // Tras mover con el teclado, el foco sigue al elemento en su nueva posición
  useEffect(() => {
    if (focusIndex == null) return;
    handles.current[focusIndex]?.focus();
    setFocusIndex(null);
  }, [focusIndex]);

  const move = (a, b) => {
    if (a === b || b < 0 || b >= items.length) return false;
    onChange(moveItem(items, a, b));
    return true;
  };

  const reset = () => {
    setArmed(null);
    setFrom(null);
    setOver(null);
  };

  const handleProps = (index, name) => ({
    ref: (el) => {
      handles.current[index] = el;
    },
    onPointerDown: () => setArmed(index),
    onPointerUp: () => setArmed(null),
    onKeyDown: (e) => {
      const delta = KEY_DELTA[e.key];
      if (!delta) return;
      e.preventDefault();
      if (move(index, index + delta)) setFocusIndex(index + delta);
    },
    "aria-label": `Reordenar ${name} (${index + 1} de ${items.length}): arrastra o usa las flechas`,
  });

  const rowProps = (index) => ({
    draggable: armed === index,
    onDragStart: (e) => {
      setFrom(index);
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", String(index));
    },
    onDragOver: (e) => {
      if (from === null) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      if (over !== index) setOver(index);
    },
    onDrop: (e) => {
      if (from === null) return;
      e.preventDefault();
      move(from, index);
      reset();
    },
    onDragEnd: reset,
  });

  /** Clases de estado: fila arrastrada (atenuada) y destino (resaltado) */
  const rowClass = (index) =>
    from === index ? "opacity-40" : from !== null && over === index ? "!border-cyan-400 bg-cyan-500/10" : "";

  return { handleProps, rowProps, rowClass, move };
}

export function DragHandle({ className = "", ...props }) {
  return (
    <button
      type="button"
      title="Arrastra o usa las flechas para reordenar"
      className={`grid min-h-9 w-6 shrink-0 cursor-grab touch-none place-items-center rounded text-gray-500 hover:bg-white/10 hover:text-gray-200 active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 ${className}`}
      {...props}
    >
      <GripVertical aria-hidden="true" className="size-4" />
    </button>
  );
}
