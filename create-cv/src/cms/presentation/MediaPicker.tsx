// MediaPicker local — patrón MILORD (biblioteca / URL / subir) adaptado a /__admin/*
import { useEffect, useRef, useState, type DragEvent } from "react";
import {
  Check,
  ClipboardPaste,
  FileText,
  Film,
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
import { isDocumentSrc, isVideoSrc } from "../../shared/application/media";
import { useBodyScrollLock } from "../../shared/presentation/hooks/scroll";
import { ScrollArea } from "../../shared/presentation/ui/ScrollArea";
import { handleTablistKeyDown, useModalFocus } from "../../shared/presentation/hooks/focus";

/** Máximo por archivo que sirve Cloudflare (el servidor local aplica el mismo límite) */
const MAX_UPLOAD_MB = 25;

/**
 * Qué admite cada selector: "media" (imágenes y vídeos), "image" (favicon…)
 * o "document" (PDF o imagen: el CV).
 * `noun` se usa en los textos de la interfaz.
 */
/** Qué admite un selector de medios */
export type MediaKind = "media" | "image" | "document";

/** Lo que devuelve el selector al elegir un archivo */
export interface PickedMedia {
  src: string;
  alt: string;
}

type PickerTab = "gallery" | "url" | "upload";
type TypeFilter = "all" | "image" | "video";

const KINDS: Record<MediaKind, { accept: string; prefixes: string[]; noun: string; formats: string }> = {
  media: { accept: "image/*,video/*", prefixes: ["image/", "video/"], noun: "imagen o vídeo", formats: "PNG, JPG, WEBP, GIF, SVG, MP4, WEBM, MOV" },
  image: { accept: "image/*", prefixes: ["image/"], noun: "imagen", formats: "PNG, JPG, WEBP, GIF, SVG" },
  document: { accept: "application/pdf,image/*", prefixes: ["application/pdf", "image/"], noun: "PDF o imagen", formats: "PDF, PNG, JPG, WEBP" },
};

/** Qué archivos de la biblioteca se ofrecen en cada selector */
const FITS_KIND: Record<MediaKind, (src: string) => boolean> = {
  media: (src) => !isDocumentSrc(src),
  image: (src) => !isDocumentSrc(src) && !isVideoSrc(src),
  document: (src) => !isVideoSrc(src),
};

const EXT_BY_TYPE: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
  "image/avif": ".avif",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
  "video/ogg": ".ogv",
  "application/pdf": ".pdf",
};

const accepts = (kind: MediaKind, file: File | null | undefined) =>
  KINDS[kind].prefixes.some((p) => file?.type?.startsWith(p));

/** Primer archivo admitido de una lista (drop / portapapeles) */
const firstMedia = (files: FileList | null | undefined, kind: MediaKind) =>
  [...(files || [])].find((f) => accepts(kind, f)) || null;

const TYPE_FILTERS: { id: TypeFilter; label: string }[] = [
  { id: "all", label: "Todo" },
  { id: "image", label: "Imágenes" },
  { id: "video", label: "Vídeos" },
];

/**
 * Las capturas pegadas llegan como "image.png" (o sin nombre): se les da uno
 * con fecha para que no choquen entre sí. Los archivos con nombre propio se respetan.
 */
function namedForUpload(file: File): File {
  if (file.name && !/^image\.\w+$/i.test(file.name)) return file;
  const stamp = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
  const ext = EXT_BY_TYPE[file.type] || ".png";
  return new File([file], `pegada-${stamp}${ext}`, { type: file.type });
}

/** ¿El texto pegado es un enlace? (se lleva a la pestaña URL directa) */
const isUrl = (text: string | undefined): text is string => /^https?:\/\/\S+$/i.test(text || "");

/**
 * Miniatura de una imagen o del primer fotograma de un vídeo (con insignia de vídeo).
 * `start`: segundo del fotograma (inicio del recorte).
 */
export function MediaThumb({
  src,
  alt = "",
  className = "",
  start = 0,
}: {
  src: string;
  alt?: string;
  className?: string;
  start?: number;
}) {
  type LoadStatus = "loading" | "ok" | "error";
  // El estado va ligado al src: al cambiar la URL vuelve a "loading" y reintenta
  const [load, setLoad] = useState<{ src: string; status: LoadStatus }>({ src, status: "loading" });
  const status = load.src === src ? load.status : "loading";
  const setStatus = (next: LoadStatus) => setLoad({ src, status: next });
  const video = isVideoSrc(src);
  const doc = isDocumentSrc(src);
  const mediaCls = `absolute inset-0 w-full h-full object-cover m-0 p-0 border-0 block transition-transform duration-300 ${
    status === "ok" ? "group-hover:scale-105" : "invisible"
  }`;

  return (
    <span
      className={`relative block overflow-hidden bg-black m-0 p-0 ${className}`}
    >
      {doc ? (
        <span className="absolute inset-0 grid place-items-center bg-zinc-900 text-red-300">
          <span className="flex flex-col items-center gap-1">
            <FileText className="size-8" aria-hidden="true" />
            <span className="font-mono text-[10px] font-bold text-gray-400">PDF</span>
          </span>
        </span>
      ) : status === "error" || !src ? (
        <span className="absolute inset-0 grid place-items-center text-gray-500">
          <ImageOff className="size-8 opacity-50" aria-hidden="true" />
        </span>
      ) : video ? (
        <video
          key={src}
          src={`${src}#t=${start || 0.1}`}
          muted
          playsInline
          preload="metadata"
          aria-label={alt || undefined}
          className={mediaCls}
          onLoadedData={() => setStatus("ok")}
          onError={() => setStatus("error")}
        />
      ) : (
        <img
          key={src}
          src={src}
          alt={alt}
          className={mediaCls}
          onLoad={() => setStatus("ok")}
          onError={() => setStatus("error")}
        />
      )}
      {video && status !== "error" ? (
        <span className="pointer-events-none absolute right-1 bottom-1 grid size-5 place-items-center rounded bg-black/75 text-white">
          <Film aria-hidden="true" className="size-3" />
          <span className="sr-only">Vídeo</span>
        </span>
      ) : null}
      {status === "loading" && src && !doc && (
        <span className="absolute inset-0 grid place-items-center">
          <Loader2 className="size-5 animate-spin text-gray-400" aria-hidden="true" />
        </span>
      )}
    </span>
  );
}

function SegmentedTabs<T extends string>({
  value,
  onChange,
  tabs,
}: {
  value: T;
  onChange: (key: T) => void;
  tabs: { key: T; label: string }[];
}) {
  return (
    <div
      role="tablist"
      aria-label="Origen del archivo"
      onKeyDown={(e) => handleTablistKeyDown(e, (key) => onChange(key as T))}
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
  kind = "media",
}: {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (picked: PickedMedia) => void;
  /** Carpeta de public/images donde se guardan las subidas */
  folder?: string;
  selectedSrc?: string | null;
  kind?: MediaKind;
}) {
  const { accept, noun, formats } = KINDS[kind];
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [tab, setTab] = useState<PickerTab>("gallery");
  const [assets, setAssets] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [directUrl, setDirectUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setTab("gallery");
    setTypeFilter("all");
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
  const dialogRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);
  // Última versión de handleUpload (se define después del return temprano)
  const uploadRef = useRef<((file: File) => Promise<void>) | null>(null);

  // Ctrl+V con el modal abierto: una imagen se sube; un enlace va a «URL directa»
  useEffect(() => {
    if (!isOpen) return;
    const onPaste = (e: ClipboardEvent) => {
      const file = firstMedia(e.clipboardData?.files, kind);
      if (file) {
        e.preventDefault();
        setTab("upload");
        uploadRef.current?.(file);
        return;
      }
      const text = e.clipboardData?.getData("text")?.trim();
      if (isUrl(text) && !(e.target as Element | null)?.closest?.("input, textarea")) {
        e.preventDefault();
        setTab("url");
        setDirectUrl(text);
      }
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [isOpen, kind]);
  useBodyScrollLock(isOpen);
  useModalFocus(dialogRef, isOpen, onClose);

  if (!isOpen) return null;

  const visibleAssets = assets.filter((src) => {
    const video = isVideoSrc(src);
    if (!FITS_KIND[kind](src)) return false;
    if (typeFilter === "image") return !video;
    if (typeFilter === "video") return video;
    return true;
  });

  const pick = (src: string) => {
    const filename = src.split("/").pop() || "imagen";
    onSelect({
      src,
      // Si la imagen ya se usa con un texto alternativo, se reutiliza
      alt: knownAlt(content, src) || filename.replace(/\.[^.]+$/, ""),
    });
    onClose();
  };

  const handleUpload = async (picked: File | null | undefined) => {
    if (!picked || isUploading) return;
    if (!accepts(kind, picked)) {
      setError(kind === "image" ? "Aquí solo se pueden subir imágenes" : "Solo se pueden subir imágenes o vídeos");
      return;
    }
    if (picked.size > MAX_UPLOAD_MB * 1024 * 1024) {
      const mb = (picked.size / 1024 / 1024).toFixed(1);
      setError(
        `El archivo pesa ${mb} MB y el máximo por archivo en Cloudflare es ${MAX_UPLOAD_MB} MB: comprímelo o recórtalo antes de subirlo`
      );
      return;
    }
    const file = namedForUpload(picked);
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
      setError(String((err as Error)?.message || err));
    } finally {
      setIsUploading(false);
    }
  };

  uploadRef.current = handleUpload;

  /** Botón «Pegar del portapapeles» (API asíncrona; Chrome pide permiso la primera vez) */
  const pasteFromClipboard = async () => {
    setError("");
    try {
      for (const item of await navigator.clipboard.read()) {
        const type = item.types.find((t) => t.startsWith("image/"));
        if (type) {
          const blob = await item.getType(type);
          return handleUpload(new File([blob], "", { type }));
        }
        if (item.types.includes("text/plain")) {
          const text = (await (await item.getType("text/plain")).text()).trim();
          if (isUrl(text)) {
            setTab("url");
            setDirectUrl(text);
            return;
          }
        }
      }
      setError("El portapapeles no contiene una imagen ni un enlace");
    } catch {
      setError("No se pudo leer el portapapeles: permite el acceso o usa Ctrl+V");
    }
  };

  // Arrastrar archivos sobre el modal (el contador evita parpadeos al pasar por hijos)
  const hasFiles = (e: DragEvent<HTMLElement>) => [...(e.dataTransfer?.types || [])].includes("Files");
  const dragHandlers = {
    onDragEnter: (e: DragEvent<HTMLElement>) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth.current += 1;
      setDragging(true);
    },
    onDragOver: (e: DragEvent<HTMLElement>) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    },
    onDragLeave: (e: DragEvent<HTMLElement>) => {
      if (!hasFiles(e)) return;
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (dragDepth.current === 0) setDragging(false);
    },
    onDrop: (e: DragEvent<HTMLElement>) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth.current = 0;
      setDragging(false);
      const file = firstMedia(e.dataTransfer.files, kind);
      setTab("upload");
      if (file) handleUpload(file);
      else setError(kind === "image" ? "Aquí solo se pueden subir imágenes" : "Solo se pueden subir imágenes o vídeos");
    },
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
      {...dragHandlers}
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
                accept={accept}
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

        <ScrollArea outerClassName="flex-1 pr-(--sb-edge)" className="relative p-4 pr-2">
          {dragging && tab !== "upload" ? (
            <div className="pointer-events-none absolute inset-3 z-10 grid place-items-center rounded-xl border-2 border-dashed border-cyan-400 bg-zinc-950/90 text-sm font-semibold text-cyan-200">
              Suelta el archivo para subirlo
            </div>
          ) : null}
          {tab === "gallery" && (
            <>
              {isLoading ? (
                <div className="py-20 flex flex-col items-center gap-2 text-gray-500">
                  <Loader2 className="size-8 animate-spin" aria-hidden="true" />
                  <p className="text-sm">Cargando archivos…</p>
                </div>
              ) : visibleAssets.length === 0 && typeFilter === "all" ? (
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
                {visibleAssets.length === 0 ? (
                  <p className="py-10 text-center text-sm text-gray-500">No hay archivos de este tipo</p>
                ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {visibleAssets.map((src) => {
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
                  aria-label={`URL de la ${noun}`}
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
            <div
              className={`py-10 px-4 flex flex-col items-center gap-4 text-center rounded-xl border-2 border-dashed transition-colors ${
                dragging
                  ? "border-cyan-400 bg-cyan-500/10"
                  : "border-white/15 bg-white/[0.02]"
              }`}
            >
              <div className="w-14 h-14 rounded-full bg-cyan-500/15 border border-dashed border-cyan-500/40 grid place-items-center text-cyan-300">
                {isUploading ? (
                  <Loader2 aria-hidden="true" className="size-7 animate-spin" />
                ) : (
                  <Upload aria-hidden="true" className="size-7" />
                )}
              </div>
              <div>
                <p className="font-semibold text-sm">
                  {dragging
                    ? "Suelta el archivo para subirlo"
                    : `Arrastra, pega o selecciona una ${noun}`}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Pega con{" "}
                  <kbd className="rounded border border-white/15 bg-white/5 px-1 font-mono text-[10px] text-gray-300">
                    Ctrl
                  </kbd>
                  +
                  <kbd className="rounded border border-white/15 bg-white/5 px-1 font-mono text-[10px] text-gray-300">
                    V
                  </kbd>{" "}
                  una captura o una imagen copiada
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {formats} · máx. {MAX_UPLOAD_MB} MB · se guarda en{" "}
                  <code className="text-gray-400">public/images/{folder}/</code>
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={pasteFromClipboard}
                disabled={isUploading}
                className="inline-flex items-center gap-2 text-sm px-5 py-3 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-gray-100 min-h-11 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
              >
                <ClipboardPaste aria-hidden="true" className="size-4 text-cyan-300" />
                Pegar del portapapeles
              </button>
              <label className="inline-flex items-center gap-2 text-sm px-5 py-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white min-h-11 cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-cyan-300">
                {isUploading ? (
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                ) : (
                  <Upload aria-hidden="true" className="size-4" />
                )}
                {isUploading ? "Subiendo…" : "Elegir archivo"}
                <input
                  type="file"
                  accept={accept}
                  className="sr-only"
                  disabled={isUploading}
                  onChange={(e) => {
                    handleUpload(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
              </div>
            </div>
          )}

          {error && (
            <p role="alert" className="text-xs text-red-400 mt-3">
              {error}
            </p>
          )}
        </ScrollArea>

        <footer className="px-4 py-3 border-t border-white/10 flex items-center justify-between gap-3">
          <span className="text-[11px] text-gray-500">
            Arrastra o pega (Ctrl+V) una {noun} en cualquier pestaña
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
