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
import { isVideoSrc, readVideo } from "../../application/media";
import { prefersReducedMotion } from "../hooks/motion";

/** Miniatura fija: el primer fotograma (del recorte) en los vídeos */
const Poster = ({ media, onError, className }) =>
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
const NoImage = ({ className = "", iconClassName = "size-8", label }) => (
  <div
    className={`grid place-items-center text-gray-500 ${className}`}
    role={label ? "img" : undefined}
    aria-label={label}
  >
    <ImageOff aria-hidden="true" className={`${iconClassName} opacity-70`} />
  </div>
);

export const ImageGallery = ({ images = [], label = "galería", flush = false }) => {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [broken, setBroken] = useState(() => new Set());

  const markBroken = useCallback(
    (src) =>
      setBroken((prev) => (prev.has(src) ? prev : new Set(prev).add(src))),
    []
  );
  const isBroken = (img) => !img?.src || broken.has(img.src);

  const go = useCallback(
    (delta) =>
      setIndex((prev) => (prev + delta + images.length) % images.length),
    [images.length]
  );

  const openLightbox = useCallback(() => setLightbox(true), []);
  const closeLightbox = useCallback(() => setLightbox(false), []);

  const lightboxRef = useRef(null);
  useBodyScrollLock(lightbox && images.length > 0);
  useModalFocus(lightboxRef, lightbox && images.length > 0, closeLightbox);

  /* ESC + flechas cuando el modal está abierto */
  useEffect(() => {
    if (!lightbox || images.length === 0) return;

    const onKey = (e) => {
      // Con el foco en un vídeo, las flechas avanzan/retroceden el vídeo
      if (e.target instanceof HTMLMediaElement) return;
      if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, images.length, go, closeLightbox]);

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
  const current = images[activeIndex];
  const currentBroken = isBroken(current);
  const currentIsVideo = isVideoSrc(current.src);
  // Con controles nativos (barra inferior) los puntos de navegación estorban
  const currentHasControls =
    currentIsVideo &&
    (() => {
      const v = readVideo(current);
      return v.controls || (v.autoplay && prefersReducedMotion());
    })();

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
          // Con el vídeo abierto en pantalla completa, el de la tarjeta no suena a la vez
          <FramedMedia
            key={current.src}
            media={current}
            alt={current.alt ?? `${label} ${activeIndex + 1}`}
            onError={() => markBroken(current.src)}
          />
        )}

        {/* Ampliar: transparente fuera de hover; borde superior derecho (no aplica a imagen rota) */}
        {!currentBroken && (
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

      {images.length > 1 && (
        <p className="mt-1.5 text-xs text-gray-500 tabular-nums">
          {activeIndex + 1} / {images.length}
        </p>
      )}

      {/* Modal pantalla completa — portal a body: ancestros con transform
          (reveal, hover:-translate-y) convierten fixed en relativo a ellos */}
      {lightbox &&
        createPortal(
          <div
            ref={lightboxRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${label}: ${currentIsVideo ? "vídeo" : "imagen"} en pantalla completa`}
            className="fixed inset-0 z-[70] bg-black/95 flex flex-col"
            onClick={closeLightbox}
          >
            {/* Barra superior */}
            <div
              className="flex items-center justify-between gap-3 px-4 py-3 shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="text-sm text-white/80 truncate min-w-0">
                {current.alt ?? label}
                {images.length > 1 && (
                  <span className="ml-2 tabular-nums text-white/50">
                    {activeIndex + 1} / {images.length}
                  </span>
                )}
              </p>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Cerrar pantalla completa"
                className="shrink-0 w-10 h-10 grid place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>

            {/* Imagen */}
            <div
              className="flex-1 min-h-0 flex items-center justify-center px-4 pb-4"
              onClick={(e) => e.stopPropagation()}
            >
              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Imagen anterior"
                  className="shrink-0 w-11 h-11 mr-2 grid place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                >
                  <ChevronLeft aria-hidden="true" className="size-6" />
                </button>
              )}

              {currentBroken ? (
                <NoImage
                  className="flex-1 self-stretch text-white/50"
                  iconClassName="size-12"
                  label={`${label} ${activeIndex + 1}: imagen no disponible`}
                />
              ) : currentIsVideo ? (
                <SegmentVideo
                  key={`lb-${current.src}`}
                  src={current.src}
                  video={readVideo(current)}
                  label={current.alt ?? `${label} ${activeIndex + 1}`}
                  controls
                  onError={() => markBroken(current.src)}
                  className="max-w-full max-h-full object-contain"
                />
              ) : (
                <img
                  key={`lb-${current.src}`}
                  src={current.src}
                  alt={current.alt ?? `${label} ${activeIndex + 1}`}
                  onError={() => markBroken(current.src)}
                  className="max-w-full max-h-full object-contain select-none"
                />
              )}

              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Imagen siguiente"
                  className="shrink-0 w-11 h-11 ml-2 grid place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                >
                  <ChevronRight aria-hidden="true" className="size-6" />
                </button>
              )}
            </div>

            {/* Miniaturas */}
            {images.length > 1 && (
              <div
                className="shrink-0 flex justify-center gap-2 pb-3 pt-1 px-4 overflow-x-auto"
                onClick={(e) => e.stopPropagation()}
              >
                {images.map((img, i) => (
                  <button
                    key={`lb-dot-${img.src}-${i}`}
                    type="button"
                    aria-label={`Ir a imagen ${i + 1}`}
                    aria-current={i === activeIndex}
                    onClick={() => setIndex(i)}
                    className={`shrink-0 w-14 h-9 rounded overflow-hidden border-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                      i === activeIndex
                        ? "border-blue-500"
                        : "border-white/20 opacity-60 hover:opacity-100"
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
        )}
    </div>
  );
};
