import type { ReactNode } from "react";
import { CalendarDays, X } from "lucide-react";
import { formatDate, isIsoDate } from "../../../shared/application/date";
import { inputCls } from "../../../shared/presentation/ui/formStyles";

/**
 * Fecha con calendario (input date nativo, calendario oscuro). Guarda "AAAA-MM-DD";
 * vacío = sin fecha. Si el valor es un texto antiguo escrito a mano, se avisa.
 */
export function DateField({
  label,
  value,
  onChange,
}: {
  label: ReactNode;
  value: string | undefined;
  onChange: (value: string) => void;
}) {
  const iso = isIsoDate(value) ? value : "";
  const legacy = value && !iso ? value : "";
  return (
    <div className="space-y-1.5">
      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-gray-400">{label}</span>
        <span className="relative block">
            <CalendarDays
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-cyan-400"
            />
            <input
              type="date"
              value={iso}
              onChange={(e) => onChange(e.target.value)}
              className={`${inputCls} pl-9 [color-scheme:dark] [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-calendar-picker-indicator]:hover:opacity-100`}
            />
        </span>
      </label>
      <div className="flex min-h-5 items-center justify-between gap-2 text-[11px]">
        <span className="text-gray-500">
          {iso ? <>En la web: <span className="text-gray-300">{formatDate(iso)}</span></> : legacy ? (
            <span className="text-amber-300/80">Texto anterior: «{legacy}». Elige la fecha en el calendario.</span>
          ) : "Sin fecha"}
        </span>
        {value ? (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-gray-400 hover:bg-white/5 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <X aria-hidden="true" className="size-3" />
            Quitar fecha
          </button>
        ) : null}
      </div>
    </div>
  );
}
