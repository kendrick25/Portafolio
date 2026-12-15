// Aviso flotante abajo al centro (guardado del panel, envío del formulario de contacto).
// El contenedor aria-live está siempre montado: así el lector de pantalla anuncia cada aviso.
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import type { ToastMessage, ToastTone } from "./useToast";

const TONE: Record<ToastTone, { box: string; icon: string; Icon: typeof Info }> = {
  info: { box: "border-cyan-500/40 bg-zinc-900/95 text-cyan-100", icon: "text-cyan-400", Icon: Info },
  ok: { box: "border-emerald-500/40 bg-emerald-950/90 text-emerald-100", icon: "text-emerald-400", Icon: CheckCircle2 },
  err: { box: "border-red-500/40 bg-red-950/90 text-red-200", icon: "text-red-400", Icon: AlertCircle },
};

/**
 * `colors`: color de acento por tono (icono y borde), p. ej. los del tema de la web;
 * sin él, la paleta fija del panel.
 */
export function Toast({
  toast,
  onClose,
  colors,
}: {
  toast: ToastMessage | null;
  onClose: () => void;
  colors?: Partial<Record<ToastTone, string>>;
}) {
  const tone = toast ? TONE[toast.tone] : null;
  const Icon = toast?.icon || tone?.Icon;
  const accent = toast ? colors?.[toast.tone] : undefined;
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center px-4"
    >
      {toast && tone && Icon && (
        <div
          key={toast.id}
          role={toast.tone === "err" ? "alert" : "status"}
          className={`pointer-events-auto inline-flex max-w-xl items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium shadow-xl backdrop-blur-sm ${tone.box}`}
          style={accent ? { borderColor: accent } : undefined}
        >
          <Icon
            aria-hidden="true"
            className={`size-4 shrink-0 ${tone.icon}`}
            style={accent ? { color: accent } : undefined}
          />
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar aviso"
            className="ml-1 shrink-0 rounded p-0.5 text-current/70 hover:bg-white/10 hover:text-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
          >
            <X aria-hidden="true" className="size-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
