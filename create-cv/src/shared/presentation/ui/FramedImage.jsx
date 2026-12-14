// Imagen dentro de un marco de proporción fija (galerías: 16:9) con el encuadre
// elegido en el panel. La usan la web y la vista previa del editor: se ven igual.
import { clampNumber } from "../../application/number";

/** Encuadre por defecto: recortar para llenar el marco, centrado, sin zoom */
export const DEFAULT_FRAME = Object.freeze({ fit: "cover", x: 50, y: 50, zoom: 1 });
export const MAX_ZOOM = 3;

/**
 * Encuadre normalizado de una imagen `{ src, alt, frame? }`.
 * - fit "cover": llena el marco recortando; x/y (0–100 %) eligen qué parte se ve; zoom 1–3
 * - fit "contain": la imagen completa, sin recorte, sobre un fondo difuminado de sí misma
 */
export function readFrame(image) {
  const f = image?.frame || {};
  return {
    fit: f.fit === "contain" ? "contain" : "cover",
    x: clampNumber(f.x, 0, 100, DEFAULT_FRAME.x),
    y: clampNumber(f.y, 0, 100, DEFAULT_FRAME.y),
    zoom: clampNumber(f.zoom, 1, MAX_ZOOM, DEFAULT_FRAME.zoom),
  };
}

/** ¿El encuadre es el de por defecto? (no hace falta guardarlo) */
export const isDefaultFrame = (frame) =>
  Object.keys(DEFAULT_FRAME).every((k) => frame[k] === DEFAULT_FRAME[k]);

function imageStyle({ fit, x, y, zoom }) {
  if (fit === "contain") return { objectFit: "contain" };
  const origin = `${x}% ${y}%`;
  return {
    objectFit: "cover",
    objectPosition: origin,
    // El zoom crece desde el mismo punto: el foco elegido no se sale del marco
    transform: zoom > 1 ? `scale(${zoom})` : undefined,
    transformOrigin: origin,
  };
}

/**
 * Rellena su contenedor (que debe ser `relative` y con overflow oculto).
 * @param {{ image: { src: string, alt?: string, frame?: object }, frame?: object, alt?: string,
 *   onError?: () => void, loading?: "lazy" | "eager", draggable?: boolean }} props
 *   `frame` (opcional) sustituye al de la imagen: vista previa sin guardar
 */
export function FramedImage({ image, frame, alt, onError, loading = "lazy", draggable }) {
  const f = frame ? readFrame({ frame }) : readFrame(image);
  return (
    <>
      {f.fit === "contain" ? (
        <img
          src={image.src}
          alt=""
          aria-hidden="true"
          loading={loading}
          draggable={false}
          className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-xl"
        />
      ) : null}
      <img
        src={image.src}
        alt={alt ?? image.alt ?? ""}
        width={640}
        height={360}
        loading={loading}
        draggable={draggable}
        onError={onError}
        className="absolute inset-0 m-0 block h-full w-full border-0 p-0"
        style={imageStyle(f)}
      />
    </>
  );
}
