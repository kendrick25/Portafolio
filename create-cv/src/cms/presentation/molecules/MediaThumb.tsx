import { useState } from "react";
import { FileText, Film, ImageOff, Loader2 } from "lucide-react";
import { isDocumentSrc, isVideoSrc } from "../../../shared/application/media";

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
