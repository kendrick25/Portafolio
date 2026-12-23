import { Check, Globe, Link2 } from "lucide-react";
import { MediaThumb } from "../molecules/MediaThumb";
import { KINDS, type MediaKind } from "../mediaKinds";

/** Pestaña «URL directa» del selector de medios */
export function MediaUrlForm({
  url,
  onChange,
  onApply,
  kind,
}: {
  url: string;
  onChange: (url: string) => void;
  onApply: () => void;
  kind: MediaKind;
}) {
  const { noun } = KINDS[kind];
  return (
    <div className="max-w-md mx-auto py-6 space-y-4 text-center">
      <div className="mx-auto w-12 h-12 rounded-full bg-cyan-500/15 border border-cyan-500/30 grid place-items-center text-cyan-300">
        <Globe aria-hidden="true" className="size-6" />
      </div>
      <h4 className="font-bold tracking-tight">
        Vincular recurso por URL
      </h4>
      <p className="text-xs text-gray-500">
        Enlace directo a una {noun} alojada en la web (CDN, Unsplash…).
        {kind === "media" ? " Los vídeos necesitan la URL del archivo (.mp4, .webm), no la de YouTube." : ""}
      </p>
      <div className="relative text-left">
        <Link2
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-500"
        />
        <input
          type="url"
          value={url}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onApply();
            }
          }}
          placeholder="https://ejemplo.com/imagen.jpg"
          className="w-full pl-9 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500/60 focus-visible:ring-2 focus-visible:ring-cyan-500/30"
          aria-label={`URL de la ${noun}`}
        />
      </div>
      {url.trim() && (
        <div className="p-3 bg-white/5 border border-white/10 rounded-lg flex items-center gap-3 text-left">
          <div className="w-12 h-12 rounded border border-white/10 overflow-hidden shrink-0 bg-black">
            <MediaThumb
              src={url.trim()}
              alt="Vista previa"
              className="relative w-full h-full min-h-full"
            />
          </div>
          <div className="min-w-0 text-xs text-gray-400">
            <span className="font-semibold text-gray-200 block truncate">
              Vista previa
            </span>
            <span className="truncate block font-mono text-[10px]">
              {url.trim()}
            </span>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={onApply}
        disabled={!url.trim()}
        className="w-full inline-flex items-center justify-center gap-2 text-sm px-4 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white min-h-11 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
      >
        <Check aria-hidden="true" className="size-4" />
        Usar esta URL
      </button>
    </div>
  );
}
