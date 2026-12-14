// Medios del contenido: imágenes y vídeos. Un elemento de galería es
// { src, alt, frame?, video? }; `frame` (encuadre) vale para ambos y `video`
// (sonido, reproducción, recorte) solo para vídeos. Sin la clave = por defecto.
import { clampNumber } from "./number";

export const IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "webp", "gif", "svg", "avif"];
export const VIDEO_EXTENSIONS = ["mp4", "webm", "mov", "m4v", "ogv"];
/** Documentos descargables (p. ej. el CV del hero) */
export const DOCUMENT_EXTENSIONS = ["pdf"];

const extRe = (list) => new RegExp(`\\.(${list.join("|")})([?#].*)?$`, "i");
const VIDEO_RE = extRe(VIDEO_EXTENSIONS);
const DOCUMENT_RE = extRe(DOCUMENT_EXTENSIONS);
export const MEDIA_RE = extRe([...IMAGE_EXTENSIONS, ...VIDEO_EXTENSIONS, ...DOCUMENT_EXTENSIONS]);

/** ¿La ruta o URL apunta a un vídeo? (por la extensión) */
export const isVideoSrc = (src) => typeof src === "string" && VIDEO_RE.test(src);

/** ¿La ruta o URL apunta a un documento (PDF)? */
export const isDocumentSrc = (src) => typeof src === "string" && DOCUMENT_RE.test(src);

/**
 * Reproducción por defecto: como un GIF (silenciado, automático y en bucle, sin controles).
 * `start`/`end` recortan lo que se reproduce (segundos; `end` null = hasta el final).
 */
export const DEFAULT_VIDEO = Object.freeze({
  muted: true,
  autoplay: true,
  loop: true,
  controls: false,
  start: 0,
  end: null,
});

const bool = (value, fallback) => (typeof value === "boolean" ? value : fallback);
const round1 = (n) => Math.round(n * 10) / 10;

/** Ajustes de vídeo normalizados de un elemento `{ video? }` */
export function readVideo(item) {
  const v = item?.video || {};
  const start = round1(clampNumber(v.start, 0, 86400, 0));
  const end = v.end == null || v.end === "" ? null : round1(clampNumber(v.end, 0, 86400, 0));
  return {
    muted: bool(v.muted, DEFAULT_VIDEO.muted),
    autoplay: bool(v.autoplay, DEFAULT_VIDEO.autoplay),
    loop: bool(v.loop, DEFAULT_VIDEO.loop),
    controls: bool(v.controls, DEFAULT_VIDEO.controls),
    start,
    // Un fin anterior al inicio no recorta nada
    end: end != null && end > start ? end : null,
  };
}

/** ¿Los ajustes son los de por defecto? (no hace falta guardarlos) */
export const isDefaultVideo = (video) =>
  Object.keys(DEFAULT_VIDEO).every((k) => video[k] === DEFAULT_VIDEO[k]);

/** "75.4" → "1:15.4" */
export function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "—";
  // Redondeo antes de separar: 9.96 s → "0:10", no "0:010"
  const t = Math.round(Math.max(0, seconds) * 10) / 10;
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${m}:${s < 10 ? "0" : ""}${s.toFixed(1).replace(/\.0$/, "")}`;
}

/** Texto corto del recorte para insignias: "0:03 – 0:12" o null si no hay */
export function trimLabel(video) {
  if (!video.start && video.end == null) return null;
  return `${formatTime(video.start)} – ${video.end == null ? "fin" : formatTime(video.end)}`;
}

/**
 * Elemento `{ src, alt, … }` con estos ajustes; `null` quita la clave
 * (encuadre / reproducción por defecto: no se guardan).
 */
export function withMediaOptions(item, { frame = null, video = null }) {
  const { frame: _frame, video: _video, ...rest } = item;
  return { ...rest, ...(frame ? { frame } : {}), ...(video ? { video } : {}) };
}
