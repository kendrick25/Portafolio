// Selector de favicon (icono de pestaña) — MediaPicker de un solo archivo
import { useState } from "react";
import { Image as ImageIcon, Trash2, Upload } from "lucide-react";
import { MediaPicker, MediaThumb } from "./MediaPicker";

const inputCls =
  "w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-blue-500/50 focus-visible:ring-2 focus-visible:ring-blue-500/40";

export function FaviconField({ label = "Icono de pestaña (favicon)", value = "", onChange }) {
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div className="space-y-1.5">
      <span className="block text-xs font-medium text-gray-400">{label}</span>

      <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-3">
        <span
          className="size-12 shrink-0 grid place-items-center rounded-lg border border-white/10 bg-black overflow-hidden"
          aria-hidden="true"
        >
          {value ? (
            <MediaThumb src={value} alt="Favicon" className="size-12" />
          ) : (
            <ImageIcon className="size-5 text-gray-600" />
          )}
        </span>

        <div className="flex-1 min-w-0 space-y-2">
          <input
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/favicon.svg o https://…"
            className={inputCls}
            aria-label="Ruta o URL del favicon"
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
            {value ? (
              <button
                type="button"
                onClick={() => onChange("")}
                className="inline-flex items-center gap-1.5 text-xs px-2.5 py-2 rounded border border-white/10 bg-white/5 text-gray-400 hover:text-red-300 hover:border-red-400/40 min-h-9 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
              >
                <Trash2 aria-hidden="true" className="size-3.5" />
                Quitar
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <MediaPicker
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={({ src }) => {
          onChange(src);
          setPickerOpen(false);
        }}
        folder="favicon"
        selectedSrc={value || null}
      />
    </div>
  );
}
