import { useEffect, useRef, type ReactNode } from "react";
import { Check, Minus } from "lucide-react";

/**
 * Casilla circular. `mixed` = estado intermedio (solo «Acepto todo» con una de las dos marcada).
 * El input nativo se mantiene (teclado, lectores de pantalla); solo cambia su aspecto.
 */
export function RoundCheck({
  id,
  checked,
  mixed = false,
  onChange,
  accent,
  border,
  mark,
  label,
  children,
}: {
  id: string;
  checked: boolean;
  mixed?: boolean;
  onChange: (checked: boolean) => void;
  accent: string;
  border: string;
  mark: string;
  /** Nombre accesible si el texto visible no basta (p. ej. el enlace va fuera del label) */
  label?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = mixed;
  }, [mixed]);
  const filled = checked || mixed;
  const Mark = mixed ? Minus : Check;
  return (
    <div className="flex items-start gap-3">
      <span className="relative mt-0.5 grid size-5 shrink-0 place-items-center">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-label={label}
          className="peer size-5 cursor-pointer appearance-none rounded-full border-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ borderColor: filled ? accent : border, backgroundColor: filled ? accent : "transparent", outlineColor: accent }}
        />
        <Mark
          aria-hidden="true"
          strokeWidth={3.5}
          className={`pointer-events-none absolute size-3 transition-opacity ${filled ? "opacity-100" : "opacity-0"}`}
          style={{ color: mark }}
        />
      </span>
      <div className="text-sm leading-snug">{children}</div>
    </div>
  );
}
