// MediaPicker local — patrón MILORD (biblioteca / URL / subir) adaptado a /__admin/*
import { useEffect, useRef, useState } from "react";
import {
  Check,
  Globe,
  Image as ImageIcon,
  ImageOff,
  Link2,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import { adminFetch } from "../infrastructure/adminApi";
import { useContent } from "../application";
import { knownAlt } from "../domain/mediaLibrary";
import { useBodyScrollLock } from "../../shared/presentation/hooks/scroll";
import { handleTablistKeyDown, useModalFocus } from "../../shared/presentation/hooks/focus";

const ACCEPT = "image/*";

export function MediaThumb({ src, alt = "", className = "" }) {
  // El estado va ligado al src: al cambiar la URL vuelve a "loading" y reintenta
  const [load, setLoad] = useState({ src, status: "loading" });
  const status = load.src === src ? load.status : "loading";
  const setStatus = (next) => setLoad({ src, status: next });

  return (
    <span
      className={`relative block overflow-hidden bg-black m-0 p-0 ${className}`}
    >
      {status === "error" || !src ? (
        <span className="absolute inset-0 grid place-items-center text-gray-500">
          <ImageOff className="size-8 opacity-50" aria-hidden="true" />
        </span>
      ) : (
        <img
          key={src}
          src={src}
          alt={alt}
          className={`absolute inset-0 w-full h-full object-cover m-0 p-0 border-0 block transition-transform duration-300 ${
            status === "ok" ? "group-hover:scale-105" : "invisible"
          }`}
          onLoad={() => setStatus("ok")}
          onError={() => setStatus("error")}
        />
      )}
      {status === "loading" && src && (
        <span className="absolute inset-0 grid place-items-center">
          <Loader2 className="size-5 animate-spin text-gray-400" aria-hidden="true" />
        </span>
      )}
    </span>
  );
}

function SegmentedTabs({ value, onChange, tabs }) {
  return (
    <div
      role="tablist"
      aria-label="Origen del archivo"
      onKeyDown={(e) => handleTablistKeyDown(e, onChange)}
      className="inline-flex rounded-lg border border-white/10 bg-black/30 p-0.5 gap-0.5"
    >
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          data-tab={tab.key}
          aria-selected={value === tab.key}
          tabIndex={value === tab.key ? 0 : -1}
          onClick={() => onChange(tab.key)}
          className={`text-[11px] font-semibold px-2.5 py-1.5 rounded-md min-h-8 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
            value === tab.key
              ? "bg-cyan-500/20 text-cyan-200"
              : "text-gray-400 hover:text-white hover:bg-white/5"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Modal de selección de medios (estilo MILORD MediaPicker).
 * - Biblioteca: archivos de public/images vía GET /__admin/images
 * - URL Directa: pegar enlace
 * - Subir: POST /__admin/upload
 */
export function MediaPicker({
  isOpen,
  onClose,
  onSelect,
  folder = "misc",
  selectedSrc = null,
}) {
  const [tab, setTab] = useState("gallery");
  const [assets, setAssets] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [directUrl, setDirectUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setTab("gallery");
    setDirectUrl("");
    setError("");
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || tab !== "gallery") return;
    let active = true;
    setIsLoading(true);
    (async () => {
      try {
        const res = await adminFetch("/__admin/images");
        const list = res.ok ? await res.json() : [];
        if (active && Array.isArray(list)) setAssets(list);
        else if (active) setAssets([]);
      } catch {
        if (active) setAssets([]);
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [isOpen, tab]);

  const { content } = useContent();
  const dialogRef = useRef(null);
  useBodyScrollLock(isOpen);
  useModalFocus(dialogRef, isOpen, onClose);

  if (!isOpen) return null;

  const pick = (src) => {
    const filename = src.split("/").pop() || "imagen";
    onSelect({
      src,
      // Si la imagen ya se usa con un texto alternativo, se reutiliza
      alt: knownAlt(content, src) || filename.replace(/\.[^.]+$/, ""),
    });
    onClose();
  };

  const handleUpload = async (file) => {
    if (!file) return;
    setIsUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await adminFetch(
        `/__admin/upload?folder=${encodeURIComponent(folder)}&name=${encodeURIComponent(file.name)}`,
        { method: "POST", body: fd }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al subir");
      pick(data.url);
    } catch (err) {
      setError(String(err.message || err));
    } finally {
      setIsUploading(false);
    }
  };

  const applyDirectUrl = () => {
    const url = directUrl.trim();
    if (!url) return;
    pick(url);
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Multimedia"
      className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-3xl max-h-[90vh] bg-zinc-950 border border-white/10 rounded-xl shadow-2xl flex flex-col overflow-hidden">
        <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-white/10 bg-zinc-900/90">
          <div className="flex items-center gap-2 min-w-0">
            <ImageIcon aria-hidden="true" className="size-5 text-cyan-400 shrink-0" />
            <h3 className="text-sm font-bold tracking-tight">Multimedia</h3>
            <SegmentedTabs
              value={tab}
              onChange={setTab}
              tabs={[
                { key: "gallery", label: "Biblioteca" },
                { key: "url", label: "URL directa" },
                { key: "upload", label: "Subir" },
              ]}
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded bg-cyan-600 hover:bg-cyan-500 text-white min-h-9 cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-cyan-300">
              {isUploading ? (
                <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
              ) : (
                <Upload aria-hidden="true" className="size-3.5" />
              )}
              {isUploading ? "Subiendo…" : "Subir archivo"}
              <input
                type="file"
                accept={ACCEPT}
                className="sr-only"
                disabled={isUploading}
                onChange={(e) => {
                  handleUpload(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="w-9 h-9 grid place-items-center rounded text-gray-300 hover:text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 pr-6 min-h-0">
          {tab === "gallery" && (
            <>
              {isLoading ? (
                <div className="py-20 flex flex-col items-center gap-2 text-gray-500">
                  <Loader2 className="size-8 animate-spin" aria-hidden="true" />
                  <p className="text-sm">Cargando archivos…</p>
                </div>
              ) : assets.length === 0 ? (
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
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {assets.map((src) => {
                    const isSelected = selectedSrc === src;
                    const filename = src.split("/").pop() || src;
                    return (
                      <button
                        key={src}
                        type="button"
                        onClick={() => pick(src)}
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
            </>
          )}

          {tab === "url" && (
            <div className="max-w-md mx-auto py-6 space-y-4 text-center">
              <div className="mx-auto w-12 h-12 rounded-full bg-cyan-500/15 border border-cyan-500/30 grid place-items-center text-cyan-300">
                <Globe aria-hidden="true" className="size-6" />
              </div>
              <h4 className="font-bold tracking-tight">
                Vincular recurso por URL
              </h4>
              <p className="text-xs text-gray-500">
                Enlace directo a una imagen alojada en la web
                (CDN, Unsplash, etc.)
              </p>
              <div className="relative text-left">
                <Link2
                  aria-hidden="true"
                  className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-500"
                />
                <input
                  type="url"
                  value={directUrl}
                  onChange={(e) => setDirectUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      applyDirectUrl();
                    }
                  }}
                  placeholder="https://ejemplo.com/imagen.jpg"
                  className="w-full pl-9 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500/60 focus-visible:ring-2 focus-visible:ring-cyan-500/30"
                  aria-label="URL de la imagen"
                />
              </div>
              {directUrl.trim() && (
                <div className="p-3 bg-white/5 border border-white/10 rounded-lg flex items-center gap-3 text-left">
                  <div className="w-12 h-12 rounded border border-white/10 overflow-hidden shrink-0 bg-black">
                    <MediaThumb
                      src={directUrl.trim()}
                      alt="Vista previa"
                      className="relative w-full h-full min-h-full"
                    />
                  </div>
                  <div className="min-w-0 text-xs text-gray-400">
                    <span className="font-semibold text-gray-200 block truncate">
                      Vista previa
                    </span>
                    <span className="truncate block font-mono text-[10px]">
                      {directUrl.trim()}
                    </span>
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={applyDirectUrl}
                disabled={!directUrl.trim()}
                className="w-full inline-flex items-center justify-center gap-2 text-sm px-4 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white min-h-11 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
              >
                <Check aria-hidden="true" className="size-4" />
                Usar esta URL
              </button>
            </div>
          )}

          {tab === "upload" && (
            <div className="py-12 flex flex-col items-center gap-4 text-center">
              <div className="w-14 h-14 rounded-full bg-cyan-500/15 border border-dashed border-cyan-500/40 grid place-items-center text-cyan-300">
                <Upload aria-hidden="true" className="size-7" />
              </div>
              <div>
                <p className="font-semibold text-sm">
                  Arrastra o selecciona una imagen
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  PNG, JPG, WEBP, GIF, SVG · se guarda en{" "}
                  <code className="text-gray-400">public/images/{folder}/</code>
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-sm px-5 py-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white min-h-11 cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-cyan-300">
                {isUploading ? (
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                ) : (
                  <Upload aria-hidden="true" className="size-4" />
                )}
                {isUploading ? "Subiendo…" : "Elegir archivo"}
                <input
                  type="file"
                  accept={ACCEPT}
                  className="sr-only"
                  disabled={isUploading}
                  onChange={(e) => {
                    handleUpload(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
          )}

          {error && <p className="text-xs text-red-400 mt-3">{error}</p>}
        </div>

        <footer className="px-4 py-3 border-t border-white/10 flex items-center justify-between gap-3">
          <span className="text-[11px] text-gray-500">
            Formatos: PNG, JPG, WEBP, GIF, SVG o URL directa
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-xs px-3 py-2 rounded bg-white/5 hover:bg-white/10 text-gray-200 min-h-9 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          >
            Cerrar
          </button>
        </footer>
      </div>
    </div>
  );
}
