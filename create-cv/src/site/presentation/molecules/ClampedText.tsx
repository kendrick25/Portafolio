// Texto recortado a N líneas para la vista previa en tarjeta.
// Hook + pieza separada: el modal de detalle vive en ProjectModal.
import type { ReactNode } from "react";
import type { Clamp } from "./useClamp";

const CLAMP: Record<number, string> = { 2: "line-clamp-2", 3: "line-clamp-3", 4: "line-clamp-4" };

/** Párrafo recortado. Reserva siempre `lines` líneas: textos más cortos no descuadran la fila. */
export function ClampedText({
  clamp,
  color,
  className = "",
  children,
}: {
  clamp: Clamp;
  color: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <p
      ref={clamp.ref}
      id={clamp.id}
      className={`leading-relaxed text-pretty ${clamp.expanded ? "" : CLAMP[clamp.lines] || CLAMP[2]} ${className}`}
      style={{ color, minHeight: `${clamp.lines}lh` }}
    >
      {children}
    </p>
  );
}
