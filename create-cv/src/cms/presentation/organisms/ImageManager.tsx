// Galería de imágenes y vídeos estilo MILORD MediaFileCards + acceso al MediaPicker
import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Crop,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Link2,
  Pencil,
  Scissors,
  SlidersHorizontal,
  Trash2,
  Upload,
  Volume2,
} from "lucide-react";
import { withItemHidden } from "../../domain/visibility";
import { MediaPicker } from "./MediaPicker";
import { MediaThumb } from "../molecules/MediaThumb";
import type { PickedMedia } from "../mediaKinds";
import { MediaEditor } from "./MediaEditor";
import {
  isVideoSrc,
  readVideo,
  trimLabel,
  withMediaOptions,
  type MediaItem,
} from "../../../shared/application/media";
import { inputCls } from "../../../shared/presentation/ui/formStyles";


const ACTION_BTN =
  "grid place-items-center size-6 rounded-full bg-black/80 border border-white/15 text-white shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 disabled:opacity-30 disabled:cursor-not-allowed";

export function ImageManager({
  label,
  images = [],
  onChange,
  folder = "misc",
}: {
  label: string;
  images?: MediaItem[];
  onChange: (next: MediaItem[]) => void;
  folder?: string;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingSrc, setEditingSrc] = useState<string | null>("");
  const [framingIndex, setFramingIndex] = useState<number | null>(null);

  const move = (index: number, delta: number) => {
    const next = [...images];
    const target = index + delta;
    const a = next[index];
    const b = next[target];
    if (a === undefined || b === undefined) return;
    next[index] = b;
    next[target] = a;
    onChange(next);
  };

  const removeAt = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
    if (editingIndex === index) {
      setEditingIndex(null);
      setEditingSrc("");
    }
  };

  const setAt = (index: number, patch: Partial<MediaItem>) => {
    onChange(images.map((img, i) => (i === index ? { ...img, ...patch } : img)));
  };

  const replaceAt = (index: number, next: MediaItem) => {
    onChange(images.map((img, i) => (i === index ? next : img)));
  };

  const handlePick = ({ src, alt }: PickedMedia) => {
    const current = editingIndex != null ? images[editingIndex] : undefined;
    if (editingIndex != null && current) {
      const next = { ...current, src, alt: alt || current.alt || "" };
      // Otro archivo: el encuadre y el recorte del anterior no le sirven.
      // El mismo archivo (p. ej. «Reemplazar» y confirmar el que ya estaba) los conserva.
      replaceAt(editingIndex, src === current.src ? next : withMediaOptions(next, {}));
    } else {
      onChange([...images, { src, alt: alt || "" }]);
    }
    setEditingIndex(null);
    setEditingSrc("");
  };

  const openEdit = (index: number) => {
    setEditingIndex(index);
    setEditingSrc(images[index]?.src || "");
    setPickerOpen(true);
  };

  const openAdd = () => {
    setEditingIndex(null);
    setEditingSrc(null);
    setPickerOpen(true);
  };

  useEffect(() => {
    if (editingIndex != null && editingSrc) {
      setAt(editingIndex, { src: editingSrc });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingSrc]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
        <span className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
          <ImageIcon aria-hidden="true" className="size-3.5 text-cyan-400" />
          {label} [{images.length}]
        </span>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 text-xs px-2.5 py-2 rounded border border-white/10 bg-white/5 text-gray-200 hover:border-cyan-400/50 hover:text-cyan-200 min-h-9 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          title="Subir, elegir de la biblioteca o vincular por URL"
        >
          <Upload aria-hidden="true" className="size-3.5 text-cyan-400" />
          Agregar
        </button>
      </div>

      {images.length === 0 ? (
        <div className="rounded-lg border border-dashed border-white/15 bg-white/[0.03] py-10 flex flex-col items-center gap-2 text-gray-500">
          <ImageIcon className="size-10 opacity-30" aria-hidden="true" />
          <p className="text-sm font-medium">Sin imágenes ni vídeos</p>
          <p className="text-xs">Usa «Agregar» para subir o elegir un archivo</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {images.map((img, index) => {
            const number = String(index + 1).padStart(2, "0");
            const canPrev = index > 0;
            const canNext = index < images.length - 1;
            const isVideo = isVideoSrc(img.src);
            const video = isVideo ? readVideo(img) : null;
            const trim = video ? trimLabel(video) : null;
            const noun = isVideo ? "vídeo" : "imagen";

            return (
              <div
                key={`${img.src}-${index}`}
                className="group relative overflow-hidden bg-black"
              >
                <div className="relative aspect-[4/3] overflow-hidden m-0 p-0">
                  <MediaThumb
                    src={img.src}
                    start={video?.start}
                    alt={img.alt || `Archivo ${number}`}
                    className={`absolute inset-0 w-full h-full m-0 p-0 ${img.hidden ? "opacity-35" : ""}`}
                  />

                  {/* Tinte hover */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-black/0 group-hover:bg-black/40 group-focus-within:bg-black/40 transition-colors pointer-events-none"
                  />

                  {/* Badge de orden (+ aviso de encuadre ajustado) */}
                  <span className="absolute top-2 left-2 z-20 flex gap-1 pointer-events-none">
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-black/80 text-white border border-white/10">
                      {number}
                    </span>
                    {img.hidden ? (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-zinc-700 text-white">
                        <EyeOff aria-hidden="true" className="size-2.5" />
                        Oculta
                      </span>
                    ) : null}
                    {img.frame ? (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-cyan-500/90 text-white">
                        <Crop aria-hidden="true" className="size-2.5" />
                        Encuadre
                      </span>
                    ) : null}
                    {trim ? (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold tabular-nums bg-cyan-500/90 text-white">
                        <Scissors aria-hidden="true" className="size-2.5" />
                        {trim}
                      </span>
                    ) : null}
                    {video && !video.muted ? (
                      <span className="inline-flex items-center px-1 py-0.5 rounded bg-cyan-500/90 text-white" title="Con sonido">
                        <Volume2 aria-hidden="true" className="size-2.5" />
                        <span className="sr-only">Con sonido</span>
                      </span>
                    ) : null}
                  </span>

                  {/* Flechas de orden — arriba a la derecha (donde estaba editar) */}
                  <div className="absolute top-1.5 right-1.5 z-20 flex gap-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150">
                    <button
                      type="button"
                      onClick={() => move(index, -1)}
                      disabled={!canPrev}
                      title="Mover antes"
                      aria-label="Mover antes"
                      className={`${ACTION_BTN} hover:text-cyan-300 hover:border-cyan-400/50`}
                    >
                      <ChevronLeft aria-hidden="true" className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(index, 1)}
                      disabled={!canNext}
                      title="Mover después"
                      aria-label="Mover después"
                      className={`${ACTION_BTN} hover:text-cyan-300 hover:border-cyan-400/50`}
                    >
                      <ChevronRight aria-hidden="true" className="size-3.5" />
                    </button>
                  </div>

                  {/* Editar + eliminar — al medio */}
                  <div className="absolute inset-0 z-20 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 pointer-events-none">
                    <button
                      type="button"
                      onClick={() => openEdit(index)}
                      title="Reemplazar"
                      aria-label={`Reemplazar ${noun} ${number}`}
                      className={`${ACTION_BTN} hover:text-cyan-300 hover:border-cyan-400/50 pointer-events-auto`}
                    >
                      <Pencil aria-hidden="true" className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setFramingIndex(index)}
                      disabled={!img.src}
                      title={isVideo ? "Encuadre, sonido y recorte" : "Ajustar encuadre"}
                      aria-label={`Ajustar ${noun} ${number}`}
                      className={`${ACTION_BTN} hover:text-cyan-300 hover:border-cyan-400/50 pointer-events-auto`}
                    >
                      <SlidersHorizontal aria-hidden="true" className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => replaceAt(index, withItemHidden(img, !img.hidden))}
                      title={img.hidden ? "Oculto en la web. Clic para mostrarlo" : "Visible en la web. Clic para ocultarlo"}
                      aria-label={`${img.hidden ? "Mostrar" : "Ocultar"} ${noun} ${number}`}
                      className={`${ACTION_BTN} hover:text-cyan-300 hover:border-cyan-400/50 pointer-events-auto`}
                    >
                      {img.hidden ? (
                        <EyeOff aria-hidden="true" className="size-3.5" />
                      ) : (
                        <Eye aria-hidden="true" className="size-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeAt(index)}
                      title="Eliminar"
                      aria-label={`Eliminar ${noun} ${number}`}
                      className={`${ACTION_BTN} text-rose-400 hover:text-rose-300 hover:border-rose-400/50 pointer-events-auto`}
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" />
                    </button>
                  </div>
                </div>

                <div className="px-2 py-2 space-y-1.5 border-t border-white/10">
                  <input
                    value={img.alt || ""}
                    onChange={(e) => setAt(index, { alt: e.target.value })}
                    placeholder={isVideo ? "Descripción del vídeo" : "Texto alternativo"}
                    className={`${inputCls} text-xs py-1.5`}
                    aria-label={`${isVideo ? "Descripción del vídeo" : "Texto alternativo imagen"} ${number}`}
                  />
                  <div className="flex items-center gap-1 min-w-0">
                    <Link2
                      aria-hidden="true"
                      className="size-3 text-gray-500 shrink-0"
                    />
                    <span
                      className="text-[10px] font-mono text-gray-500 truncate"
                      title={img.src}
                    >
                      {img.src || "—"}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <MediaPicker
        isOpen={pickerOpen}
        onClose={() => {
          setPickerOpen(false);
          setEditingIndex(null);
          setEditingSrc("");
        }}
        onSelect={handlePick}
        folder={folder}
        selectedSrc={editingIndex != null ? images[editingIndex]?.src : null}
      />

      <MediaEditor
        media={(framingIndex != null && images[framingIndex]) || null}
        onClose={() => setFramingIndex(null)}
        onApply={(options) => {
          const current = framingIndex != null ? images[framingIndex] : undefined;
          if (framingIndex != null && current) replaceAt(framingIndex, withMediaOptions(current, options));
          setFramingIndex(null);
        }}
      />
    </div>
  );
}
