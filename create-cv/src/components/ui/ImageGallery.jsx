import { useState } from "react";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";

const FALLBACK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#111827"/>
      <text x="50%" y="50%" fill="#6b7280" font-family="sans-serif" font-size="20" text-anchor="middle" dominant-baseline="middle">Sin imagen</text>
    </svg>`
  );

export const ImageGallery = ({ images = [], label = "galería", flush = false }) => {
  const [index, setIndex] = useState(0);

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

  const current = images[index];
  const go = (delta) =>
    setIndex((prev) => (prev + delta + images.length) % images.length);

  return (
    <div className={flush ? "w-full" : "mb-4"}>
      <div className="relative w-full aspect-video overflow-hidden bg-black group m-0 p-0">
        <img
          key={current.src}
          src={current.src}
          alt={current.alt ?? `${label} ${index + 1}`}
          width={640}
          height={360}
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK) {
              e.currentTarget.src = FALLBACK;
            }
          }}
          className="absolute inset-0 w-full h-full object-cover m-0 p-0 border-0 block"
        />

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
                  aria-selected={i === index}
                  aria-label={`Ir a imagen ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`size-2 rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                    i === index ? "bg-blue-500" : "bg-white/40 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {images.length > 1 && (
        <p className="mt-1.5 text-xs text-gray-500 tabular-nums">
          {index + 1} / {images.length}
        </p>
      )}
    </div>
  );
};
