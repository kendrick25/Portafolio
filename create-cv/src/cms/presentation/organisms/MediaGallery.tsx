import { Check, Image as ImageIcon, Loader2 } from "lucide-react";
import { fileName } from "../../../shared/application/files";
import { MediaThumb } from "../molecules/MediaThumb";
import { TYPE_FILTERS, type MediaKind, type TypeFilter } from "../mediaKinds";

/** Pestaña «Biblioteca» del selector de medios */
export function MediaGallery({
  assets,
  isLoading,
  kind,
  typeFilter,
  setTypeFilter,
  selectedSrc,
  onPick,
}: {
  /** Rutas ya filtradas por tipo */
  assets: string[];
  isLoading: boolean;
  kind: MediaKind;
  typeFilter: TypeFilter;
  setTypeFilter: (filter: TypeFilter) => void;
  selectedSrc: string | null;
  onPick: (src: string) => void;
}) {
  return (
    <>
      {isLoading ? (
        <div className="py-20 flex flex-col items-center gap-2 text-gray-500">
          <Loader2 className="size-8 animate-spin" aria-hidden="true" />
          <p className="text-sm">Cargando archivos…</p>
        </div>
      ) : assets.length === 0 && typeFilter === "all" ? (
        <div className="py-20 flex flex-col items-center gap-2 text-gray-500">
          <ImageIcon
            className="size-12 opacity-30"
            aria-hidden="true"
          />
          <p className="text-sm font-medium">
            No hay archivos en la biblioteca
          </p>
          <p className="text-xs">Sube uno con el botón de arriba</p>
        </div>
      ) : (
        <div className="space-y-3">
        {kind === "media" ? (
          <div role="group" aria-label="Tipo de archivo" className="inline-flex gap-0.5 rounded-lg border border-white/10 bg-black/30 p-0.5">
            {TYPE_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={typeFilter === f.id}
                onClick={() => setTypeFilter(f.id)}
                className={`min-h-8 rounded-md px-2.5 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                  typeFilter === f.id ? "bg-cyan-500/20 text-cyan-200" : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        ) : null}
        {assets.length === 0 ? (
          <p className="py-10 text-center text-sm text-gray-500">No hay archivos de este tipo</p>
        ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {assets.map((src) => {
            const isSelected = selectedSrc === src;
            const filename = fileName(src) || src;
            return (
              <button
                key={src}
                type="button"
                onClick={() => onPick(src)}
                className={`relative group aspect-square overflow-hidden border-2 text-left bg-black transition-[border-color,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                  isSelected
                    ? "border-cyan-400 ring-2 ring-cyan-400/30"
                    : "border-white/10 hover:border-white/30"
                }`}
              >
                <MediaThumb
                  src={src}
                  alt={filename}
                  className="absolute inset-0 w-full h-full m-0 p-0"
                />
                <span className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-[11px] text-white truncate pointer-events-none">
                  {filename}
                </span>
                {isSelected && (
                  <span className="absolute top-1.5 left-1.5 p-1 bg-cyan-500 text-white rounded-full shadow">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
        )}
        </div>
      )}
    </>
  );
}
