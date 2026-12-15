// Encuadre de un medio en su marco (lo dibuja FramedMedia; lo edita MediaEditor).
import { clampNumber } from "../../application/number";
import type { MediaFrame } from "../../application/media";

/** Encuadre por defecto: recortar para llenar el marco, centrado, sin zoom */
export const DEFAULT_FRAME: Readonly<MediaFrame> = Object.freeze({ fit: "cover", x: 50, y: 50, zoom: 1 });
export const MAX_ZOOM = 3;

/**
 * Encuadre normalizado de un elemento `{ src, frame? }`.
 * - fit "cover": llena el marco recortando; x/y (0–100 %) eligen qué parte se ve; zoom 1–3
 * - fit "contain": completo, sin recorte (las imágenes, sobre un fondo difuminado de sí mismas)
 */
export function readFrame(item: { frame?: Partial<Record<keyof MediaFrame, unknown>> } | null | undefined): MediaFrame {
  const f = item?.frame || {};
  return {
    fit: f.fit === "contain" ? "contain" : "cover",
    x: clampNumber(f.x, 0, 100, DEFAULT_FRAME.x),
    y: clampNumber(f.y, 0, 100, DEFAULT_FRAME.y),
    zoom: clampNumber(f.zoom, 1, MAX_ZOOM, DEFAULT_FRAME.zoom),
  };
}

/** ¿El encuadre es el de por defecto? (no hace falta guardarlo) */
export const isDefaultFrame = (frame: MediaFrame): boolean =>
  (Object.keys(DEFAULT_FRAME) as (keyof MediaFrame)[]).every((k) => frame[k] === DEFAULT_FRAME[k]);
