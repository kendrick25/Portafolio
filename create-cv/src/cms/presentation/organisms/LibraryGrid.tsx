import type { MouseEvent } from "react";
import { Check, FolderOpen } from "lucide-react";
import { fileName } from "../../../shared/application/files";
import type { LibraryFile } from "../../domain/ports";
import { folderOf } from "../libraryUi";
import { MediaThumb } from "../molecules/MediaThumb";

/** Miniaturas de la Biblioteca: abren el detalle o, en modo selección, se marcan */
export function LibraryGrid({
  files,
  uses,
  selecting,
  isPicked,
  selected,
  onPick,
  onSelect,
}: {
  files: LibraryFile[];
  /** Cuántas veces se usa un archivo */
  uses: (src: string) => number;
  selecting: boolean;
  isPicked: (src: string) => boolean;
  selected: string | null;
  onPick: (src: string, e: MouseEvent) => void;
  onSelect: (src: string | null) => void;
}) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3">
      {files.map((file) => {
        const count = uses(file.src);
        // En modo selección: marcado para eliminar; si no, abierto en el detalle
        const marked = selecting && isPicked(file.src);
        const isSelected = selecting ? marked : file.src === selected;
        const locked = selecting && count > 0;
        return (
          <li key={file.src}>
            <button
              type="button"
              aria-pressed={isSelected}
              aria-label={selecting ? `${marked ? "Desmarcar" : "Marcar"} ${fileName(file.src)}` : undefined}
              disabled={locked}
              title={locked ? "En uso: quita antes sus usos para poder eliminarlo" : undefined}
              onClick={(e) =>
                selecting ? onPick(file.src, e) : onSelect(isSelected ? null : file.src)
              }
              className={`group w-full overflow-hidden rounded-lg border-2 bg-black text-left transition-[border-color,box-shadow,opacity] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 disabled:cursor-not-allowed disabled:opacity-40 ${
                isSelected
                  ? selecting
                    ? "border-red-400 ring-2 ring-red-400/30"
                    : "border-cyan-400 ring-2 ring-cyan-400/30"
                  : "border-white/10 enabled:hover:border-white/30"
              }`}
            >
              <span className="relative block">
                <MediaThumb src={file.src} alt="" className="aspect-square w-full" />
                {selecting && !locked ? (
                  <span
                    aria-hidden="true"
                    className={`absolute right-1.5 top-1.5 grid size-5 place-items-center rounded border-2 shadow ${
                      marked ? "border-red-400 bg-red-500 text-white" : "border-white/70 bg-black/60 text-transparent"
                    }`}
                  >
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                ) : null}
                <span
                  className={`absolute left-1.5 top-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold shadow ${
                    count ? "bg-cyan-500 text-white" : "bg-black/75 text-gray-300"
                  }`}
                >
                  {count ? `${count} uso${count > 1 ? "s" : ""}` : "Sin uso"}
                </span>
              </span>
              <span className="block space-y-0.5 p-2">
                <span className="block truncate text-[11px] font-medium text-white" title={fileName(file.src)}>
                  {fileName(file.src)}
                </span>
                <span className="flex min-w-0 items-center gap-1 text-[10px] text-gray-500">
                  <FolderOpen aria-hidden="true" className="size-3 shrink-0" />
                  <span className="truncate">{folderOf(file.src)}</span>
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
