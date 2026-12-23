import { FolderTree, Loader2 } from "lucide-react";
import type { LibraryMove } from "../../domain/libraryFolders";
import { LIBRARY_PREFIX } from "../../domain/mediaLibrary";
import { btnNeutral } from "../libraryUi";
import { AdminSection } from "../molecules/AdminSection";

/** Archivos que se moverán a la carpeta de su proyecto */
export function LibraryTidy({
  moves,
  busy,
  onTidy,
}: {
  moves: LibraryMove[];
  busy: boolean;
  onTidy: () => void;
}) {
  return (
    <AdminSection title={`Archivos por ordenar (${moves.length})`}>
      <p className="max-w-[70ch] text-xs text-gray-400">
        Están fuera de su carpeta o su nombre no dice qué son. Cada proyecto tiene la suya, con su
        título. Se ordenan solos al pulsar «Guardar», o ahora si lo prefieres.
      </p>
      <details className="text-xs text-gray-300">
        <summary className="cursor-pointer py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400">
          Ver los cambios
        </summary>
        <ul className="mt-2 space-y-2">
          {moves.map(({ from, to }) => (
            <li key={from} className="break-all">
              <span className="text-gray-500">{from.slice(LIBRARY_PREFIX.length)}</span>
              <span className="block text-gray-200">→ {to.slice(LIBRARY_PREFIX.length)}</span>
            </li>
          ))}
        </ul>
      </details>
      <button type="button" onClick={onTidy} disabled={busy} className={btnNeutral}>
        {busy ? (
          <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
        ) : (
          <FolderTree aria-hidden="true" className="size-3.5 text-cyan-400" />
        )}
        {busy ? "Ordenando…" : "Ordenar ahora"}
      </button>
    </AdminSection>
  );
}
