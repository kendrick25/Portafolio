// Dónde va cada archivo de la biblioteca (public/images) y con qué nombre:
//   projects/<título del proyecto>/ · certificates/ · about/ · hero/ · cv/ · favicon/
// Lo usan las subidas del panel, «Guardar» y la Biblioteca.
import { slugify } from "../../shared/application/text";
import { LIBRARY_PREFIX, findImageRefs, type ImageRef } from "./mediaLibrary";
import type { Certificate, Content, Project } from "./types";

/** Carpeta de un proyecto: su título se entiende; el id interno, no */
export const projectFolder = (project: Pick<Project, "id" | "title">): string =>
  `projects/${slugify(project.title) || project.id || "misc"}`;

/** Nombres que no dicen nada: «imagen-3», «Multimedia_v2», «Captura de pantalla…» */
export const isGenericName = (base: string): boolean =>
  /^(imagen|image|img|multimedia|captura|pegada|screenshot|video|upload|unnamed|sin[-_ ]titulo)([-_ ]|\d|$)/i.test(base);

/** Restos de caracteres que se perdieron al subir: «S--nchez», «Graduate___AWS» */
const isMangled = (base: string): boolean => /--|__|_-|-_/.test(base);

/** Carpeta y nombre que describe el uso, o null si esa sección no se ordena (hero, favicon, CV…) */
function placeFor(content: Content, ref: ImageRef): { folder: string; name: string } | null {
  const [section, , index] = ref.path;
  if (section === "about") return { folder: "about", name: "about" };
  if (ref.path[1] !== "items") return null;
  if (section === "projects") {
    const project = content.projects.items[Number(index)];
    if (!project) return null;
    const folder = projectFolder(project);
    return { folder, name: folder.split("/").pop()! };
  }
  if (section === "certificates") {
    const certificate: Certificate | undefined = content.certificates.items[Number(index)];
    return certificate ? { folder: "certificates", name: slugify(certificate.title) || "certificado" } : null;
  }
  return null;
}

export interface LibraryMove {
  from: string;
  to: string;
}

/**
 * Archivos en uso que no están en su carpeta o cuyo nombre no dice nada. Los que ya están
 * bien no se tocan, así que repetirlo no cambia nada. Si un archivo se usa en varios sitios
 * manda el primero. `existing`: rutas de la biblioteca (nunca se propone pisar una).
 */
export function planMoves(content: Content, existing: string[]): LibraryMove[] {
  const files = new Set(existing);
  // Sin extensión (nada de «x-1.mp4» junto a «x-1.png») ni mayúsculas (Windows no las distingue)
  const stem = (src: string) => src.replace(/\.[^./]+$/, "").toLowerCase();
  const taken = new Set(existing.map(stem));
  const seen = new Set<string>();
  const moves: LibraryMove[] = [];

  for (const ref of findImageRefs(content)) {
    if (!files.has(ref.src) || seen.has(ref.src)) continue;
    const place = placeFor(content, ref);
    if (!place) continue;
    seen.add(ref.src);

    const [, dir = "", base = "", ext = ""] = /^(.*)\/([^/]*?)(\.[^./]+)?$/.exec(ref.src.slice(LIBRARY_PREFIX.length)) ?? [];
    const clear = !isGenericName(base) && !isMangled(base);
    if (dir === place.folder && clear) continue;
    // «skin-dease-3» en skin-dease/ se llamaba como su proyecto: si cambia el título, cambia también
    const current = dir.split("/").pop()!;
    const named = base === current || (base.startsWith(`${current}-`) && /^\d+$/.test(base.slice(current.length + 1)));
    const keepName = clear && !named;

    const pathFor = (name: string) => `${LIBRARY_PREFIX}${place.folder}/${name}${ext.toLowerCase()}`;
    // Las galerías se numeran desde el 1; un certificado suele tener una sola imagen
    const numbered = place.folder !== "certificates";
    let to = pathFor(keepName ? base : numbered ? `${place.name}-1` : place.name);
    for (let n = 2; taken.has(stem(to)); n++) to = pathFor(`${keepName ? base : place.name}-${n}`);
    taken.add(stem(to));
    moves.push({ from: ref.src, to });
  }
  return moves;
}
