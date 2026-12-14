import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  ChevronLeft,
  ChevronRight,
  ImageOff,
  Maximize2,
  X,
} from "lucide-react";

const FALLBACK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#111827"/>
      <text x="50%" y="50%" fill="#6b7280" font-family="sans-serif" font-size="20" text-anchor="middle" dominant-baseline="middle">Sin imagen</text>
    </svg>`
  );

const onImgError = (e) => {
  if (e.currentTarget.src !== FALLBACK) {
    e.currentTarget.src = FALLBACK;
  }
};

export const ImageGallery = ({ images = [], label = "galería", flush = false }) => {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  const go = useCallback(
    (delta) =>
      setIndex((prev) => (prev + delta + images.length) % images.length),
    [images.length]
  );

  const openLightbox = useCallback(() => setLightbox(true), []);
  const closeLightbox = useCallback(() => setLightbox(false), []);

  /* ESC + flechas cuando el modal está abierto; lock de scroll del body */
  useEffect(() => {
    if (!lightbox || images.length === 0) return;

    const onKey = (e) => {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
    };

    const body = document.body;
    const scrollY = window.scrollY;
    const prevOverflow = body.style.overflow;
    body.style.overflow = "hidden";

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      body.style.overflow = prevOverflow;
      window.scrollTo(0, scrollY);
    };
  }, [lightbox, images.length, go, closeLightbox]);

  if (images.length === 0) {
    return (
      <div
        className={`${flush ? "w-full mb-0" : "mb-4"} aspect-video border border-dashed border-white/10 bg-white/[0.02] grid place-items-center text-gray-500`}
        role="img"
        aria-label={`${label}: sin imágenes`}
      >
        <ImageOff aria-hidden="true" className="size-8 opacity-70" />
      </div>
    );
  }

  // Si el admin borra imágenes, el índice guardado puede quedar fuera de rango
  const activeIndex = Math.min(index, images.length - 1);
  const current = images[activeIndex];

  return (
    <div className={flush ? "w-full" : "mb-4"}>
      <div className="relative w-full aspect-video overflow-hidden bg-black group m-0 p-0">
        <img
          key={current.src}
          src={current.src}
          alt={current.alt ?? `${label} ${activeIndex + 1}`}
          width={640}
          height={360}
          loading="lazy"
          onError={onImgError}
          className="absolute inset-0 w-full h-full object-cover m-0 p-0 border-0 block"
        />

        {/* Ampliar: transparente fuera de hover; borde superior derecho */}
        <button
          type="button"
          onClick={openLightbox}
          aria-label="Ver imagen en pantalla completa"
          title="Pantalla completa"
          className="absolute top-1.5 right-1.5 z-10 w-9 h-9 grid place-items-center rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-150 hover:bg-black/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
        >
          <Maximize2 aria-hidden="true" className="size-4" />
        </button>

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

            <div
              className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5"
              role="tablist"
              aria-label="Seleccionar imagen"
            >
              {images.map((img, i) => (
                <button
                  key={img.src + i}
                  type="button"
                  role="tab"
                  aria-selected={i === activeIndex}
                  aria-label={`Ir a imagen ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`size-2 rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                    i === activeIndex ? "bg-blue-500" : "bg-white/40 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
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
            role="dialog"
            aria-modal="true"
            aria-label={`${label}: imagen en pantalla completa`}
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

              <img
                key={`lb-${current.src}`}
                src={current.src}
                alt={current.alt ?? `${label} ${activeIndex + 1}`}
                onError={onImgError}
                className="max-w-full max-h-full object-contain select-none"
              />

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
                    <img
                      src={img.src}
                      alt=""
                      onError={onImgError}
                      className="w-full h-full object-cover"
                    />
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
