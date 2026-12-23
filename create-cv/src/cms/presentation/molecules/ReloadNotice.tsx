import { RefreshCw, X } from "lucide-react";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/** Franja superior tras guardar: el panel nunca recarga la página por su cuenta */
export function ReloadNotice({ onClose, className = "" }: { onClose: () => void; className?: string }) {
  return (
    <div
      role="status"
      className={`flex w-full shrink-0 items-center gap-3 bg-emerald-800 px-4 py-2 text-sm text-white ${className}`}
    >
      <p className="min-w-0 flex-1">Cambios guardados. Si no ves alguno en la página, recárgala.</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded bg-white px-3 text-xs font-semibold text-emerald-900 hover:bg-emerald-50 ${focusRing}`}
      >
        <RefreshCw aria-hidden="true" className="size-3.5" />
        Recargar
      </button>
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar aviso"
        className={`grid size-9 shrink-0 place-items-center rounded hover:bg-white/15 ${focusRing}`}
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
