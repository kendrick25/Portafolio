// Biblioteca de medios: dónde se usa cada imagen o vídeo del contenido y cómo cambiarlo.
// Funciones puras sobre el objeto de contenido (no tocan disco ni React).
import { MEDIA_RE } from "../../shared/application/media";

/** Carpeta pública que sirve el panel local (public/images; también guarda vídeos) */
export const LIBRARY_PREFIX = "/images/";

/** ¿El texto es una referencia a un medio (ruta de la biblioteca o URL a una imagen o vídeo)? */
export function isImageRef(value) {
  if (typeof value !== "string" || !value) return false;
  return value.startsWith(LIBRARY_PREFIX) || (/^https?:\/\//i.test(value) && MEDIA_RE.test(value));
}

/**
 * Todas las referencias a imágenes del contenido.
 * - kind "object": un `{ src, alt }` (path apunta al objeto; tiene texto alternativo)
 * - kind "string": un campo de texto con la ruta (favicon, fondo del hero…)
 * @returns {{ src: string, path: (string|number)[], kind: "object"|"string", alt?: string }[]}
 */
export function findImageRefs(content) {
  const refs = [];
  const walk = (node, path) => {
    if (Array.isArray(node)) {
      node.forEach((child, i) => walk(child, [...path, i]));
      return;
    }
    if (!node || typeof node !== "object") return;
    for (const [key, value] of Object.entries(node)) {
      if (key === "theme") continue; // el tema no guarda imágenes
      if (key === "src" && isImageRef(value)) {
        refs.push({ src: value, path, kind: "object", alt: node.alt ?? "" });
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
export function groupRefsBySrc(refs) {
  const map = new Map();
  for (const ref of refs) {
    if (!map.has(ref.src)) map.set(ref.src, []);
    map.get(ref.src).push(ref);
  }
  return map;
}

const SECTION_LABELS = {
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
const SECTION_TABS = {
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

const FIELD_LABELS = {
  favicon: "Favicon",
  inkReveal: "Fondo del hero",
  image: "Imagen",
  images: "Imágenes",
  items: null, // la lista en sí no aporta: se nombra el elemento
};

const itemName = (item, index) =>
  (item && typeof item === "object" && (item.title || item.name || item.label)) ||
  `#${index + 1}`;

/** Ubicación legible de una referencia: "Proyectos › dfacescan › Imágenes › 1" */
export function describeRef(content, ref) {
  const parts = [];
  let node = content;
  ref.path.forEach((key, depth) => {
    const parentIsImages = ref.path[depth - 1] === "images";
    const child = node?.[key];
    if (depth === 0) parts.push(SECTION_LABELS[key] || key);
    else if (typeof key === "number") parts.push(parentIsImages ? String(key + 1) : itemName(child, key));
    else if (key in FIELD_LABELS) {
      if (FIELD_LABELS[key]) parts.push(FIELD_LABELS[key]);
    } else parts.push(key);
    node = child;
  });
  return parts.join(" › ");
}

/** Pestaña del panel que edita la referencia, o null */
export const refTab = (ref) => SECTION_TABS[ref.path[0]] ?? null;

const clone = (value) => structuredClone(value);

function parentOf(root, path) {
  let node = root;
  for (const key of path.slice(0, -1)) node = node?.[key];
  return node;
}

/**
 * Quita referencias: un elemento de lista se elimina de la lista; un campo de
 * texto o un objeto suelto se vacía. Se procesan de la última a la primera para
 * que los índices de una misma lista sigan siendo válidos.
 */
export function removeRefs(content, refs) {
  const next = clone(content);
  const ordered = [...refs].sort((a, b) => comparePaths(b.path, a.path));
  for (const ref of ordered) {
    const parent = parentOf(next, ref.path);
    const last = ref.path[ref.path.length - 1];
    if (parent == null) continue;
    if (Array.isArray(parent)) parent.splice(last, 1);
    else if (ref.kind === "object") parent[last] = { ...parent[last], src: "" };
    else parent[last] = "";
  }
  return next;
}

function comparePaths(a, b) {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] === b[i]) continue;
    if (typeof a[i] === "number" && typeof b[i] === "number") return a[i] - b[i];
    return String(a[i]).localeCompare(String(b[i]));
  }
  return a.length - b.length;
}

/** Cambia la ruta de una referencia concreta */
export function replaceRef(content, ref, src) {
  const next = clone(content);
  const parent = parentOf(next, ref.path);
  const last = ref.path[ref.path.length - 1];
  if (ref.kind === "object") parent[last] = { ...parent[last], src };
  else parent[last] = src;
  return next;
}

/** Cambia la ruta en todas las referencias a `from` (tras renombrar el archivo) */
export function replaceSrc(content, from, to) {
  return findImageRefs(content)
    .filter((ref) => ref.src === from)
    .reduce((acc, ref) => replaceRef(acc, ref, to), content);
}

/** Texto alternativo en todas las referencias `{ src, alt }` de una imagen */
export function setAltForSrc(content, src, alt) {
  const next = clone(content);
  for (const ref of findImageRefs(content)) {
    if (ref.src !== src || ref.kind !== "object") continue;
    const parent = parentOf(next, [...ref.path, "src"]);
    parent.alt = alt;
  }
  return next;
}

/** Texto alternativo ya usado para esa imagen (para reutilizarlo al elegirla de nuevo) */
export function knownAlt(content, src) {
  return findImageRefs(content).find((r) => r.src === src && r.kind === "object" && r.alt)?.alt ?? "";
}
