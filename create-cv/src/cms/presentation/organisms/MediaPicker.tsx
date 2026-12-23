// MediaPicker local — patrón MILORD (biblioteca / URL / subir) adaptado a /__admin/*
import { useEffect, useRef, useState, type DragEvent } from "react";
import { Image as ImageIcon, Loader2, Upload, X } from "lucide-react";
import { libraryApi } from "../../infrastructure/libraryApi";
import { fileName, formatBytes } from "../../../shared/application/files";
import { useContent } from "../../application";
import { knownAlt } from "../../domain/mediaLibrary";
import { isVideoSrc } from "../../../shared/application/media";
import { useBodyScrollLock } from "../../../shared/presentation/hooks/scroll";
import { ScrollArea } from "../../../shared/presentation/ui/ScrollArea";
import { useModalFocus } from "../../../shared/presentation/hooks/focus";
import {
  MAX_UPLOAD_MB,
  KINDS,
  FITS_KIND,
  accepts,
  firstMedia,
  namedForUpload,
  isUrl,
  type MediaKind,
  type PickedMedia,
  type TypeFilter,
} from "../mediaKinds";
import { MediaGallery } from "./MediaGallery";
import { MediaUploadZone } from "./MediaUploadZone";
import { MediaUrlForm } from "./MediaUrlForm";
import { SegmentedTabs } from "../molecules/SegmentedTabs";

type PickerTab = "gallery" | "url" | "upload";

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
  const { accept, noun } = KINDS[kind];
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
        const list = await libraryApi.list();
        if (active) setAssets(list);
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
    const name = fileName(src) || "imagen";
    onSelect({
      src,
      // Si la imagen ya se usa con un texto alternativo, se reutiliza
      alt: knownAlt(content, src) || name.replace(/\.[^.]+$/, ""),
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
      setError(
        `El archivo pesa ${formatBytes(picked.size)} y el máximo por archivo en Cloudflare es ${MAX_UPLOAD_MB} MB: comprímelo o recórtalo antes de subirlo`
      );
      return;
    }
    const file = namedForUpload(picked);
    setIsUploading(true);
    setError("");
    try {
      pick(await libraryApi.upload(file, folder));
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
            <MediaGallery
              assets={visibleAssets}
              isLoading={isLoading}
              kind={kind}
              typeFilter={typeFilter}
              setTypeFilter={setTypeFilter}
              selectedSrc={selectedSrc}
              onPick={pick}
            />
          )}

          {tab === "url" && (
            <MediaUrlForm url={directUrl} onChange={setDirectUrl} onApply={applyDirectUrl} kind={kind} />
          )}

          {tab === "upload" && (
            <MediaUploadZone
              kind={kind}
              folder={folder}
              dragging={dragging}
              isUploading={isUploading}
              onFile={handleUpload}
              onPaste={pasteFromClipboard}
            />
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
