// Qué admite cada selector de medios y cómo se reconocen los archivos.
import { isDocumentSrc, isVideoSrc } from "../../shared/application/media";

/** Máximo por archivo que sirve Cloudflare (el servidor local aplica el mismo límite) */
export const MAX_UPLOAD_MB = 25;

/** "media": imágenes y vídeos · "image": favicon… · "document": PDF o imagen (el CV) */
export type MediaKind = "media" | "image" | "document";

/** Lo que devuelve el selector al elegir un archivo */
export interface PickedMedia {
  src: string;
  alt: string;
}

export type TypeFilter = "all" | "image" | "video";

/** `noun` se usa en los textos de la interfaz */
export const KINDS: Record<MediaKind, { accept: string; prefixes: string[]; noun: string; formats: string }> = {
  media: { accept: "image/*,video/*", prefixes: ["image/", "video/"], noun: "imagen o vídeo", formats: "PNG, JPG, WEBP, GIF, SVG, MP4, WEBM, MOV" },
  image: { accept: "image/*", prefixes: ["image/"], noun: "imagen", formats: "PNG, JPG, WEBP, GIF, SVG" },
  document: { accept: "application/pdf,image/*", prefixes: ["application/pdf", "image/"], noun: "PDF o imagen", formats: "PDF, PNG, JPG, WEBP" },
};

/** Qué archivos de la biblioteca se ofrecen en cada selector */
export const FITS_KIND: Record<MediaKind, (src: string) => boolean> = {
  media: (src) => !isDocumentSrc(src),
  image: (src) => !isDocumentSrc(src) && !isVideoSrc(src),
  document: (src) => !isVideoSrc(src),
};

const EXT_BY_TYPE: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
  "image/avif": ".avif",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
  "video/ogg": ".ogv",
  "application/pdf": ".pdf",
};

export const accepts = (kind: MediaKind, file: File | null | undefined) =>
  KINDS[kind].prefixes.some((p) => file?.type?.startsWith(p));

/** Primer archivo admitido de una lista (drop / portapapeles) */
export const firstMedia = (files: FileList | null | undefined, kind: MediaKind) =>
  [...(files || [])].find((f) => accepts(kind, f)) || null;

export const TYPE_FILTERS: { id: TypeFilter; label: string }[] = [
  { id: "all", label: "Todo" },
  { id: "image", label: "Imágenes" },
  { id: "video", label: "Vídeos" },
];

/**
 * Las capturas pegadas llegan como "image.png" (o sin nombre): se les da uno
 * con fecha para que no choquen entre sí. Los archivos con nombre propio se respetan.
 */
export function namedForUpload(file: File): File {
  if (file.name && !/^image\.\w+$/i.test(file.name)) return file;
  const stamp = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
  const ext = EXT_BY_TYPE[file.type] || ".png";
  return new File([file], `pegada-${stamp}${ext}`, { type: file.type });
}

/** ¿El texto pegado es un enlace? (se lleva a la pestaña URL directa) */
export const isUrl = (text: string | undefined): text is string => /^https?:\/\/\S+$/i.test(text || "");
