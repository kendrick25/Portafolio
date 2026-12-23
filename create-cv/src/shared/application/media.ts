// Medios del contenido: imágenes y vídeos. Un elemento de galería es
// { src, alt, frame?, video? }; `frame` (encuadre) vale para ambos y `video`
// (sonido, reproducción, recorte) solo para vídeos. Sin la clave = por defecto.
import { clampNumber } from "./number";

/** Encuadre de un medio en su marco (ver presentation/ui/frame: readFrame) */
export interface MediaFrame {
  /** "cover": recorta para llenar; "contain": completo */
  fit: "cover" | "contain";
  /** Punto que se ve (0–100 %) */
  x: number;
  y: number;
  /** 1–3 */
  zoom: number;
}

/** Reproducción de un vídeo. `start`/`end` en segundos; `end` null = hasta el final */
export interface VideoOptions {
  muted: boolean;
  autoplay: boolean;
  loop: boolean;
  controls: boolean;
  start: number;
  end: number | null;
}

/** Elemento de galería o medio suelto: sin `frame` / `video` = por defecto */
export interface MediaItem {
  src: string;
  alt?: string;
  frame?: Partial<MediaFrame>;
  video?: Partial<VideoOptions>;
  /** No sale en la web; sigue en el panel */
  hidden?: boolean;
}

/** Ajustes de un medio (p. ej. el fondo del hero) guardados aparte de su ruta */
export type MediaOptions = Pick<MediaItem, "frame" | "video">;

export const IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "webp", "gif", "svg", "avif"];
export const VIDEO_EXTENSIONS = ["mp4", "webm", "mov", "m4v", "ogv"];
/** Documentos descargables (p. ej. el CV del hero) */
export const DOCUMENT_EXTENSIONS = ["pdf"];

const extRe = (list: readonly string[]) => new RegExp(`\\.(${list.join("|")})([?#].*)?$`, "i");
const VIDEO_RE = extRe(VIDEO_EXTENSIONS);
const DOCUMENT_RE = extRe(DOCUMENT_EXTENSIONS);
export const MEDIA_RE = extRe([...IMAGE_EXTENSIONS, ...VIDEO_EXTENSIONS, ...DOCUMENT_EXTENSIONS]);

/** ¿La ruta o URL apunta a un vídeo? (por la extensión) */
export const isVideoSrc = (src: unknown): src is string => typeof src === "string" && VIDEO_RE.test(src);

/**
 * Imagen que se ve mientras un vídeo de la biblioteca se descarga: está a su lado con el mismo
 * nombre («demo.mp4» → «demo.mp4.webp»). La crea el panel al subirlo. Un enlace externo no tiene.
 */
export const videoPoster = (src: unknown): string | undefined =>
  isVideoSrc(src) && src.startsWith("/images/") ? `${src.replace(/[?#].*$/, "")}.webp` : undefined;

const POSTER_RE = new RegExp(`\\.(${VIDEO_EXTENSIONS.join("|")})\\.webp$`, "i");

/** ¿Es la imagen de un vídeo? (no cuenta como archivo suelto de la biblioteca) */
export const isPosterFile = (src: string): boolean => POSTER_RE.test(src);

/** ¿La ruta o URL apunta a un documento (PDF)? */
export const isDocumentSrc = (src: unknown): src is string => typeof src === "string" && DOCUMENT_RE.test(src);

/**
 * Reproducción por defecto: como un GIF (silenciado, automático y en bucle, sin controles).
 * `start`/`end` recortan lo que se reproduce (segundos; `end` null = hasta el final).
 */
export const DEFAULT_VIDEO: Readonly<VideoOptions> = Object.freeze({
  muted: true,
  autoplay: true,
  loop: true,
  controls: false,
  start: 0,
  end: null,
});

const bool = (value: unknown, fallback: boolean) => (typeof value === "boolean" ? value : fallback);
const round1 = (n: number) => Math.round(n * 10) / 10;

/** Ajustes de vídeo normalizados de un elemento `{ video? }` (contenido guardado: puede traer texto) */
export function readVideo(item: { video?: Partial<Record<keyof VideoOptions, unknown>> } | null | undefined): VideoOptions {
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
export const isDefaultVideo = (video: VideoOptions): boolean =>
  (Object.keys(DEFAULT_VIDEO) as (keyof VideoOptions)[]).every((k) => video[k] === DEFAULT_VIDEO[k]);

/** "75.4" → "1:15.4" */
export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds)) return "—";
  // Redondeo antes de separar: 9.96 s → "0:10", no "0:010"
  const t = Math.round(Math.max(0, seconds) * 10) / 10;
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${m}:${s < 10 ? "0" : ""}${s.toFixed(1).replace(/\.0$/, "")}`;
}

/** Texto corto del recorte para insignias: "0:03 – 0:12" o null si no hay */
export function trimLabel(video: VideoOptions): string | null {
  if (!video.start && video.end == null) return null;
  return `${formatTime(video.start)} – ${video.end == null ? "fin" : formatTime(video.end)}`;
}

/**
 * Elemento `{ src, alt, … }` con estos ajustes; `null` quita la clave
 * (encuadre / reproducción por defecto: no se guardan).
 */
export function withMediaOptions<T extends MediaItem>(
  item: T,
  { frame = null, video = null }: { frame?: MediaFrame | null; video?: VideoOptions | null }
): Omit<T, "frame" | "video"> & MediaOptions {
  const { frame: _frame, video: _video, ...rest } = item;
  return { ...rest, ...(frame ? { frame } : {}), ...(video ? { video } : {}) };
}
