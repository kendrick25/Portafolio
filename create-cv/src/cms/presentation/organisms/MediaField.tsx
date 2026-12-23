// Campo de un solo medio (favicon, fondo del hero…) — abre el MediaPicker
import { useMemo, useState } from "react";
import { Image as ImageIcon, SlidersHorizontal, Trash2, Upload } from "lucide-react";
import { MediaPicker } from "./MediaPicker";
import { MediaThumb } from "../molecules/MediaThumb";
import type { MediaKind } from "../mediaKinds";
import { MediaEditor } from "./MediaEditor";
import { inputCls } from "../../../shared/presentation/ui/formStyles";
import { isVideoSrc, readVideo, trimLabel, type MediaOptions } from "../../../shared/application/media";

const NO_OPTIONS: MediaOptions = Object.freeze({});

/**
 *   Con `onOptionsChange` aparece «Ajustar» (encuadre y, en vídeos, recorte…);
 *   `background`: fondo decorativo, el vídeo siempre va silenciado, solo y en bucle
 */
export function MediaField({
  label,
  value = "",
  onChange,
  folder = "misc",
  placeholder = "/images/… o https://…",
  kind = "media",
  options = NO_OPTIONS,
  onOptionsChange,
  background = false,
}: {
  label: string;
  value?: string;
  onChange: (src: string) => void;
  folder?: string;
  placeholder?: string;
  kind?: MediaKind;
  options?: MediaOptions;
  onOptionsChange?: (options: MediaOptions) => void;
  background?: boolean;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const isVideo = isVideoSrc(value);
  // Referencia estable: el editor reinicia su borrador cuando cambia `media`
  const editingMedia = useMemo(
    () => (editing && value ? { src: value, ...options } : null),
    [editing, value, options]
  );
  const trim = isVideo ? trimLabel(readVideo(options)) : null;
  const adjusted = [options.frame ? "encuadre" : null, trim ? `recorte ${trim}` : null].filter(Boolean);

  /** Otro archivo: el encuadre y el recorte del anterior no le sirven */
  const changeSrc = (src: string) => {
    if (src !== value && onOptionsChange && (options.frame || options.video)) onOptionsChange({});
    onChange(src);
  };

  return (
    <div className="space-y-1.5">
      <span className="block text-xs font-medium text-gray-400">{label}</span>

      <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-3">
        <span
          className="size-12 shrink-0 grid place-items-center rounded-lg border border-white/10 bg-black overflow-hidden"
          aria-hidden="true"
        >
          {value ? (
            <MediaThumb src={value} alt="" start={isVideo ? readVideo(options).start : 0} className="size-12" />
          ) : (
            <ImageIcon className="size-5 text-gray-600" />
          )}
        </span>

        <div className="flex-1 min-w-0 space-y-2">
          <input
            value={value || ""}
            onChange={(e) => changeSrc(e.target.value)}
            placeholder={placeholder}
            className={inputCls}
            aria-label={`${label}: ruta o URL`}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs px-2.5 py-2 rounded border border-white/10 bg-white/5 text-gray-200 hover:border-cyan-400/50 hover:text-cyan-200 min-h-9 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <Upload aria-hidden="true" className="size-3.5 text-cyan-400" />
              Elegir / subir
            </button>
            {value && onOptionsChange ? (
              <button
                type="button"
                onClick={() => setEditing(true)}
                title={isVideo ? "Encuadre y recorte" : "Encuadre"}
                className="inline-flex items-center gap-1.5 text-xs px-2.5 py-2 rounded border border-white/10 bg-white/5 text-gray-200 hover:border-cyan-400/50 hover:text-cyan-200 min-h-9 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <SlidersHorizontal aria-hidden="true" className="size-3.5 text-cyan-400" />
                Ajustar
              </button>
            ) : null}
            {value ? (
              <button
                type="button"
                onClick={() => changeSrc("")}
                className="inline-flex items-center gap-1.5 text-xs px-2.5 py-2 rounded border border-white/10 bg-white/5 text-gray-400 hover:text-red-300 hover:border-red-400/40 min-h-9 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
              >
                <Trash2 aria-hidden="true" className="size-3.5" />
                Quitar
              </button>
            ) : null}
          </div>
          {value && adjusted.length ? (
            <p className="text-[11px] text-cyan-300/80">Ajustado: {adjusted.join(" · ")}</p>
          ) : null}
        </div>
      </div>

      <MediaPicker
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={({ src }) => {
          changeSrc(src);
          setPickerOpen(false);
        }}
        folder={folder}
        kind={kind}
        selectedSrc={value || null}
      />

      {onOptionsChange ? (
        <MediaEditor
          media={editingMedia}
          background={background}
          onClose={() => setEditing(false)}
          onApply={({ frame, video }) => {
            onOptionsChange({ ...(frame ? { frame } : {}), ...(video ? { video } : {}) });
            setEditing(false);
          }}
        />
      ) : null}
    </div>
  );
}
