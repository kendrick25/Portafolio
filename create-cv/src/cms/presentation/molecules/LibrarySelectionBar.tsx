import { Check, Loader2, Trash2, X } from "lucide-react";
import { formatBytes } from "../../../shared/application/files";
import type { LibraryFile } from "../../domain/ports";
import { btnDanger, btnNeutral } from "../libraryUi";

/** Barra de la selección múltiple: cuántos archivos hay marcados y qué hacer con ellos */
export function LibrarySelectionBar({
  picked,
  candidates,
  allPicked,
  busy,
  onToggleAll,
  onRemove,
  onCancel,
}: {
  picked: LibraryFile[];
  /** Archivos visibles sin uso */
  candidates: number;
  allPicked: boolean;
  busy: boolean;
  onToggleAll: () => void;
  onRemove: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-cyan-400/30 bg-cyan-500/[0.06] px-3 py-2">
      <span className="text-xs font-semibold text-cyan-100" aria-live="polite">
        {picked.length} seleccionado(s)
        {picked.length
          ? ` · ${formatBytes(picked.reduce((sum, f) => sum + f.size, 0))}`
          : ""}
      </span>
      <span className="text-[11px] text-gray-500">
        Solo archivos sin uso · Mayús + clic marca un rango
      </span>
      <div className="ml-auto flex flex-wrap gap-2">
        <button type="button" onClick={onToggleAll} disabled={!candidates || busy} className={btnNeutral}>
          <Check aria-hidden="true" className="size-3.5 text-cyan-400" />
          {allPicked ? "Desmarcar los visibles" : `Marcar los visibles sin uso (${candidates})`}
        </button>
        <button type="button" onClick={onRemove} disabled={!picked.length || busy} className={btnDanger}>
          {busy ? (
            <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
          ) : (
            <Trash2 aria-hidden="true" className="size-3.5" />
          )}
          Eliminar ({picked.length})
        </button>
        <button type="button" onClick={onCancel} disabled={busy} className={btnNeutral}>
          <X aria-hidden="true" className="size-3.5" />
          Cancelar
        </button>
      </div>
    </div>
  );
}
