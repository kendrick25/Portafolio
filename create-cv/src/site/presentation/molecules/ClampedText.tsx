// Texto recortado a N líneas con «Leer más» / «Leer menos». El botón solo aparece si el
// texto ocupa más de esas líneas (se vuelve a medir al cambiar el ancho, p. ej. al girar el móvil).
// Hook + piezas separadas: la tarjeta decide dónde va el botón (en proyectos, en el pie,
// para que todas las tarjetas tengan la misma estructura y alturas iguales sin expandir).
import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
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

/** Botón «Leer más» / «Leer menos»; no se pinta si el texto cabe. */
export function ClampToggle({
  clamp,
  tokens,
  className = "",
}: {
  clamp: Clamp;
  tokens: { link: string; linkHover: string };
  className?: string;
}) {
  if (!clamp.overflows) return null;
  return (
    <button
      type="button"
      aria-expanded={clamp.expanded}
      aria-controls={clamp.id}
      onClick={clamp.toggle}
      className={`inline-flex min-h-11 items-center gap-1 rounded transition-colors [color:var(--link)] hover:[color:var(--link-h)] focus-visible:[color:var(--link-h)] focus-visible:outline-2 focus-visible:outline-offset-2 ${className}`}
      style={{ "--link": tokens.link, "--link-h": tokens.linkHover }}
    >
      {clamp.expanded ? "Leer menos" : "Leer más"}
      <ChevronDown
        aria-hidden="true"
        className={`size-4 transition-transform ${clamp.expanded ? "rotate-180" : ""}`}
      />
    </button>
  );
}
