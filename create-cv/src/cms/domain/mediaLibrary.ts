// Biblioteca de medios: dónde se usa cada imagen o vídeo del contenido y cómo cambiarlo.
// Funciones puras sobre el objeto de contenido (no tocan disco ni React).
import { MEDIA_RE } from "../../shared/application/media";
import type { Content } from "./types";

/** Ruta dentro del contenido: claves de objeto e índices de lista */
export type RefPath = (string | number)[];

/**
 * Referencia a un medio del contenido.
 * - kind "object": un `{ src, alt }` (path apunta al objeto; tiene texto alternativo)
 * - kind "string": un campo de texto con la ruta (favicon, fondo del hero…)
 */
export interface ImageRef {
  src: string;
  path: RefPath;
  kind: "object" | "string";
  alt?: string;
}

/** Nodo cualquiera del contenido al recorrerlo por rutas */
type Node = Record<string | number, unknown>;
const isNode = (value: unknown): value is Node => Boolean(value) && typeof value === "object";
const at = (node: unknown, key: string | number): unknown => (isNode(node) ? node[key] : undefined);

/** Carpeta pública que sirve el panel local (public/images; también guarda vídeos) */
export const LIBRARY_PREFIX = "/images/";

/** ¿El texto es una referencia a un medio (ruta de la biblioteca o URL a una imagen o vídeo)? */
export function isImageRef(value: unknown): value is string {
  if (typeof value !== "string" || !value) return false;
  return value.startsWith(LIBRARY_PREFIX) || (/^https?:\/\//i.test(value) && MEDIA_RE.test(value));
}

/** Todas las referencias a imágenes y vídeos del contenido */
export function findImageRefs(content: Content): ImageRef[] {
  const refs: ImageRef[] = [];
  const walk = (node: unknown, path: RefPath) => {
    if (Array.isArray(node)) {
      node.forEach((child, i) => walk(child, [...path, i]));
      return;
    }
    if (!isNode(node)) return;
    for (const [key, value] of Object.entries(node)) {
      if (key === "theme") continue; // el tema no guarda imágenes
      if (key === "src" && isImageRef(value)) {
        refs.push({ src: value, path, kind: "object", alt: typeof node.alt === "string" ? node.alt : "" });
      } else if (isImageRef(value)) {
        refs.push({ src: value, path: [...path, key], kind: "string" });
      } else {
        walk(value, [...path, key]);
      }
    }
  };
  walk(content, []);
  return refs;
}

/** Referencias agrupadas por src */
export function groupRefsBySrc(refs: ImageRef[]): Map<string, ImageRef[]> {
  const map = new Map<string, ImageRef[]>();
  for (const ref of refs) {
    const list = map.get(ref.src);
    if (list) list.push(ref);
    else map.set(ref.src, [ref]);
  }
  return map;
}

const SECTION_LABELS: Partial<Record<keyof Content, string>> = {
  meta: "Sitio",
  brand: "Marca",
  home: "Home",
  about: "Acerca",
  projects: "Proyectos",
  certificates: "Certificados",
  services: "Servicios",
  contact: "Contacto",
  footer: "Footer",
  legal: "Textos legales",
};

/** Pestaña del panel donde se edita cada sección (si la hay) */
const SECTION_TABS: Partial<Record<keyof Content, string>> = {
  meta: "site",
  brand: "site",
  home: "home",
  about: "about",
  projects: "projects",
  certificates: "certificates",
  services: "services",
  contact: "contact",
  footer: "footer",
};

const FIELD_LABELS: Record<string, string | null> = {
  favicon: "Favicon",
  inkReveal: "Fondo del hero",
  image: "Imagen",
  images: "Imágenes",
  items: null, // la lista en sí no aporta: se nombra el elemento
};

const itemName = (item: unknown, index: number): string => {
  const name = isNode(item) && (item.title || item.name || item.label);
  return typeof name === "string" && name ? name : `#${index + 1}`;
};

/** Ubicación legible de una referencia: "Proyectos › dfacescan › Imágenes › 1" */
export function describeRef(content: Content, ref: ImageRef): string {
  const parts: string[] = [];
  let node: unknown = content;
  ref.path.forEach((key, depth) => {
    const parentIsImages = ref.path[depth - 1] === "images";
    const child = at(node, key);
    if (depth === 0) parts.push(SECTION_LABELS[key as keyof Content] || String(key));
    else if (typeof key === "number") parts.push(parentIsImages ? String(key + 1) : itemName(child, key));
    else if (key in FIELD_LABELS) {
      if (FIELD_LABELS[key]) parts.push(FIELD_LABELS[key]);
    } else parts.push(key);
    node = child;
  });
  return parts.join(" › ");
}

/** Pestaña del panel que edita la referencia, o null */
export const refTab = (ref: ImageRef): string | null =>
  SECTION_TABS[ref.path[0] as keyof Content] ?? null;

const clone = <T>(value: T): T => structuredClone(value);

function parentOf(root: unknown, path: RefPath): Node | null {
  let node = root;
  for (const key of path.slice(0, -1)) node = at(node, key);
  return isNode(node) ? node : null;
}

/**
 * Quita referencias: un elemento de lista se elimina de la lista; un campo de
 * texto o un objeto suelto se vacía. Se procesan de la última a la primera para
 * que los índices de una misma lista sigan siendo válidos.
 */
export function removeRefs(content: Content, refs: ImageRef[]): Content {
  const next = clone(content);
  const ordered = [...refs].sort((a, b) => comparePaths(b.path, a.path));
  for (const ref of ordered) {
    const parent = parentOf(next, ref.path);
    const last = ref.path[ref.path.length - 1];
    if (parent == null || last === undefined) continue;
    if (Array.isArray(parent)) parent.splice(Number(last), 1);
    else if (ref.kind === "object") parent[last] = { ...(at(parent, last) as Node), src: "" };
    else parent[last] = "";
  }
  return next;
}

function comparePaths(a: RefPath, b: RefPath): number {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    const x = a[i];
    const y = b[i];
    if (x === y) continue;
    if (typeof x === "number" && typeof y === "number") return x - y;
    return String(x).localeCompare(String(y));
  }
  return a.length - b.length;
}

/** Cambia la ruta de una referencia concreta */
export function replaceRef(content: Content, ref: ImageRef, src: string): Content {
  const next = clone(content);
  const parent = parentOf(next, ref.path);
  const last = ref.path[ref.path.length - 1];
  if (parent == null || last === undefined) return next;
  if (ref.kind === "object") parent[last] = { ...(at(parent, last) as Node), src };
  else parent[last] = src;
  return next;
}

/** Cambia la ruta en todas las referencias a `from` (tras renombrar el archivo) */
export function replaceSrc(content: Content, from: string, to: string): Content {
  return findImageRefs(content)
    .filter((ref) => ref.src === from)
    .reduce((acc, ref) => replaceRef(acc, ref, to), content);
}

/** Texto alternativo en todas las referencias `{ src, alt }` de una imagen */
export function setAltForSrc(content: Content, src: string, alt: string): Content {
  const next = clone(content);
  for (const ref of findImageRefs(content)) {
    if (ref.src !== src || ref.kind !== "object") continue;
    const parent = parentOf(next, [...ref.path, "src"]);
    if (parent) parent.alt = alt;
  }
  return next;
}

/** Texto alternativo ya usado para esa imagen (para reutilizarlo al elegirla de nuevo) */
export function knownAlt(content: Content, src: string): string {
  return findImageRefs(content).find((r) => r.src === src && r.kind === "object" && r.alt)?.alt ?? "";
}
