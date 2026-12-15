import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ChevronLeft,
  ChevronRight,
  ImageOff,
  Maximize2,
  X,
} from "lucide-react";
import { useBodyScrollLock } from "../hooks/scroll";
import { useModalFocus } from "../hooks/focus";
import { FramedMedia, SegmentVideo } from "./FramedMedia";
import { isVideoSrc, readVideo, type MediaItem } from "../../application/media";

/** Medio del modal; `caption` (p. ej. el título del certificado) sustituye al alt */
export type GalleryItem = MediaItem & { caption?: string };

/** Galería compartida entre tarjetas (ver ImageGallery) */
export interface GalleryCollection {
  items: GalleryItem[];
  offset: number;
  onClose?: (index: number) => void;
}

/** Miniatura fija: el primer fotograma (del recorte) en los vídeos */
const Poster = ({ media, onError, className }: { media: MediaItem; onError?: () => void; className?: string }) =>
  isVideoSrc(media.src) ? (
    <video
      src={`${media.src}#t=${readVideo(media).start || 0.1}`}
      muted
      playsInline
      preload="metadata"
      aria-hidden="true"
      onError={onError}
      className={className}
    />
  ) : (
    <img src={media.src} alt="" onError={onError} className={className} />
  );

/** Placeholder único para «sin imagen» (vacía, rota o sin referencia): solo el icono */
const NoImage = ({
  className = "",
  iconClassName = "size-8",
  label,
}: {
  className?: string;
  iconClassName?: string;
  label?: string;
}) => (
  <div
    className={`grid place-items-center text-gray-500 ${className}`}
    role={label ? "img" : undefined}
    aria-label={label}
  >
    <ImageOff aria-hidden="true" className={`${iconClassName} opacity-70`} />
  </div>
);

const navBtn =
  "shrink-0 w-11 h-11 grid place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500";

/**
 * Modal a pantalla completa. `items` son medios ({ src, alt, frame?, video?, caption? });
 * `caption` (p. ej. el título del certificado) sustituye al alt en la barra superior.
 */
const Lightbox = ({
  items,
  index,
  onIndexChange,
  onClose,
  label,
  isBroken,
  markBroken,
}: {
  items: GalleryItem[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  label: string;
  isBroken: (item: MediaItem | undefined) => boolean;
  markBroken: (src: string) => void;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const count = items.length;
  const current = items[index]!;
  const currentBroken = isBroken(current);
  const currentIsVideo = isVideoSrc(current.src);
  const itemLabel = current.alt ?? `${label} ${index + 1}`;

  const go = useCallback(
    (delta: number) => onIndexChange((index + delta + count) % count),
    [index, count, onIndexChange]
  );

  useBodyScrollLock(true);
  useModalFocus(ref, true, onClose);

  /* Flechas del teclado (ESC lo gestiona useModalFocus) */
  useEffect(() => {
    if (count < 2) return;
    const onKey = (e: KeyboardEvent) => {
      // Con el foco en un vídeo, las flechas avanzan/retroceden el vídeo
      if (e.target instanceof HTMLMediaElement) return;
      if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count, go]);

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={`${current.caption ?? label}: ${currentIsVideo ? "vídeo" : "imagen"} en pantalla completa`}
      className="fixed inset-0 z-[70] bg-black/95 flex flex-col"
      onClick={onClose}
    >
      {/* Barra superior */}
      <div
        className="flex items-center justify-between gap-3 px-4 py-3 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-sm text-white/80 truncate min-w-0">
          {current.caption ?? current.alt ?? label}
          {count > 1 && (
            <span className="ml-2 tabular-nums text-white/50">
              {index + 1} / {count}
            </span>
          )}
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar pantalla completa"
          className={`${navBtn} w-10 h-10`}
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>

      {/* Imagen o vídeo */}
      <div
        className="flex-1 min-h-0 flex items-center justify-center px-4 pb-4"
        onClick={(e) => e.stopPropagation()}
      >
        {count > 1 && (
          <button type="button" onClick={() => go(-1)} aria-label="Anterior" className={`${navBtn} mr-2`}>
            <ChevronLeft aria-hidden="true" className="size-6" />
          </button>
        )}

        {currentBroken ? (
          <NoImage
            className="flex-1 self-stretch text-white/50"
            iconClassName="size-12"
            label={`${itemLabel}: imagen no disponible`}
          />
        ) : currentIsVideo ? (
          <SegmentVideo
            key={`lb-${index}-${current.src}`}
            src={current.src}
            video={readVideo(current)}
            label={itemLabel}
            onError={() => markBroken(current.src)}
            className="max-w-full max-h-full object-contain"
          />
        ) : (
          <img
            key={`lb-${index}-${current.src}`}
            src={current.src}
            alt={itemLabel}
            onError={() => markBroken(current.src)}
            className="max-w-full max-h-full object-contain select-none"
          />
        )}

        {count > 1 && (
          <button type="button" onClick={() => go(1)} aria-label="Siguiente" className={`${navBtn} ml-2`}>
            <ChevronRight aria-hidden="true" className="size-6" />
          </button>
        )}
      </div>

      {/* Miniaturas */}
      {count > 1 && (
        <div
          className="shrink-0 flex gap-2 pb-3 pt-1 px-4 overflow-x-auto"
          // safe center: centradas si caben; si no, desde la izquierda con scroll
          style={{ justifyContent: "safe center" }}
          onClick={(e) => e.stopPropagation()}
        >
          {items.map((img, i) => (
            <button
              key={`lb-dot-${img.src}-${i}`}
              type="button"
              aria-label={`Ir a ${img.caption ?? `imagen ${i + 1}`}`}
              title={img.caption}
              aria-current={i === index}
              onClick={() => onIndexChange(i)}
              className={`shrink-0 w-14 h-9 rounded overflow-hidden border-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                i === index ? "border-blue-500" : "border-white/20 opacity-60 hover:opacity-100"
              }`}
            >
              {isBroken(img) ? (
                <NoImage className="w-full h-full text-white/50" iconClassName="size-4" />
              ) : (
                <Poster
                  media={img}
                  onError={() => markBroken(img.src)}
                  className="w-full h-full object-cover"
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body
  );
};

/**
 * Galería de una tarjeta. Con `collection` el modal a pantalla completa recorre
 * los medios de todas las tarjetas (p. ej. todos los certificados):
 * `{ items, offset, onClose? }` — `offset` = posición de la 1.ª imagen de esta
 * tarjeta en `items`; `onClose(i)` recibe el último elemento visto.
 * `fullscreen={false}` quita el botón de pantalla completa (p. ej. «Acerca de mí»).
 * `zoomOnHover`: acercamiento leve al pasar el ratón por la imagen (tarjetas).
 */
export const ImageGallery = ({
  images = [],
  label = "galería",
  flush = false,
  collection,
  fullscreen = true,
  zoomOnHover = false,
}: {
  images?: MediaItem[];
  label?: string;
  flush?: boolean;
  collection?: GalleryCollection;
  fullscreen?: boolean;
  zoomOnHover?: boolean;
}) => {
  const [index, setIndex] = useState(0);
  /** Posición abierta en el modal (null = cerrado) */
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [broken, setBroken] = useState(() => new Set<string>());

  const markBroken = useCallback(
    (src: string) =>
      setBroken((prev) => (prev.has(src) ? prev : new Set(prev).add(src))),
    []
  );
  const isBroken = (img: MediaItem | undefined) => !img?.src || broken.has(img.src);

  const go = useCallback(
    (delta: number) =>
      setIndex((prev) => (prev + delta + images.length) % images.length),
    [images.length]
  );

  const lightboxItems = collection?.items ?? images;
  const offset = collection?.offset ?? 0;
  const lightbox = lightboxIndex !== null;

  if (images.length === 0) {
    return (
      <NoImage
        className={`${flush ? "w-full mb-0" : "mb-4"} aspect-video border border-dashed border-white/10 bg-white/[0.02]`}
        label={`${label}: sin imágenes`}
      />
    );
  }

  // Si el admin borra imágenes, el índice guardado puede quedar fuera de rango
  const activeIndex = Math.min(index, images.length - 1);
  const current = images[activeIndex]!;
  const currentBroken = isBroken(current);
  const currentIsVideo = isVideoSrc(current.src);
  // Con controles nativos (barra inferior) los puntos de navegación estorban
  const currentHasControls = currentIsVideo && readVideo(current).controls;

  const openLightbox = () => setLightboxIndex(offset + activeIndex);
  const closeLightbox = () => {
    if (lightboxIndex === null) return;
    const own = lightboxIndex - offset;
    // Si se cerró en una imagen de esta tarjeta, la tarjeta la muestra
    if (own >= 0 && own < images.length) setIndex(own);
    setLightboxIndex(null);
    collection?.onClose?.(lightboxIndex);
  };

  return (
    <div className={flush ? "w-full" : "mb-4"}>
      <div
        className={`relative w-full aspect-video overflow-hidden group m-0 p-0 ${
          currentBroken ? "bg-white/[0.02]" : "bg-black"
        }`}
      >
        {currentBroken ? (
          <NoImage
            className="absolute inset-0"
            label={`${label} ${activeIndex + 1}: imagen no disponible`}
          />
        ) : lightbox && currentIsVideo ? null : (
          // Con el vídeo abierto en pantalla completa, el de la tarjeta no suena a la vez.
          // El acercamiento va en un envoltorio: el encuadre (zoom del panel) usa su propio
          // transform dentro. Sin él en vídeos con controles, que quedarían recortados.
          <div
            className={`absolute inset-0 ${
              zoomOnHover && !currentHasControls
                ? "transition-transform duration-500 ease-out group-hover:scale-105"
                : ""
            }`}
          >
            <FramedMedia
              key={current.src}
              media={current}
              alt={current.alt ?? `${label} ${activeIndex + 1}`}
              onError={() => markBroken(current.src)}
            />
          </div>
        )}
        {/* Contador: esquina superior izquierda, siempre visible (la ampliación va a la derecha) */}
        {images.length > 1 && (
          <span className="pointer-events-none absolute top-2 left-2 z-10 rounded-full bg-black/60 px-2 py-0.5 text-xs font-medium text-white tabular-nums">
            <span className="sr-only">Imagen </span>
            {activeIndex + 1} / {images.length}
          </span>
        )}
        {/* Ampliar: transparente fuera de hover; borde superior derecho (no aplica a imagen rota) */}
        {fullscreen && !currentBroken && (
        <button
          type="button"
          onClick={openLightbox}
          aria-label={`Ver ${currentIsVideo ? "vídeo" : "imagen"} en pantalla completa`}
          title="Pantalla completa"
          className="absolute top-1.5 right-1.5 z-10 w-9 h-9 grid place-items-center rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-150 hover:bg-black/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
        >
          <Maximize2 aria-hidden="true" className="size-4" />
        </button>
        )}

        {images.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Imagen anterior"
              onClick={() => go(-1)}
              className="absolute left-1 top-1/2 -translate-y-1/2 w-9 h-9 grid place-items-center rounded-full bg-black/55 text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-150 hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
            >
              <ChevronLeft aria-hidden="true" className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Imagen siguiente"
              onClick={() => go(1)}
              className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 grid place-items-center rounded-full bg-black/55 text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-150 hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
            >
              <ChevronRight aria-hidden="true" className="size-5" />
            </button>

            {!currentHasControls && (
            <div
              className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5"
              role="group"
              aria-label="Seleccionar imagen"
            >
              {images.map((img, i) => (
                <button
                  key={img.src + i}
                  type="button"
                  aria-current={i === activeIndex ? "true" : undefined}
                  aria-label={`Ir a imagen ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`size-2 rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                    i === activeIndex ? "bg-blue-500" : "bg-white/40 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
            )}
          </>
        )}
      </div>

      {/* Modal en portal a body: ancestros con transform
          (reveal, hover:-translate-y) convierten fixed en relativo a ellos */}
      {lightbox && lightboxIndex < lightboxItems.length && (
        <Lightbox
          items={lightboxItems}
          index={lightboxIndex}
          onIndexChange={setLightboxIndex}
          onClose={closeLightbox}
          label={label}
          isBroken={isBroken}
          markBroken={markBroken}
        />
      )}
    </div>
  );
};
