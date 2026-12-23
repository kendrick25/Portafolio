import type { Project } from "../../cms/application/contract";

/** Cuántos proyectos se destacan como máximo (filas anchas de «Proyectos») */
const MAX_FEATURED = 2;

/** ¿Tiene sitio propio en línea? */
export const isPublished = (project: Project): boolean => /^https?:\/\//.test(project.href?.trim() ?? "");

/** Proyectos con portada (su primer medio), en el orden del panel */
export const projectsWithCover = (items: Project[]): Project[] => items.filter((p) => p.images?.[0]?.src);

/** Separa los destacados (publicados) del resto, conservando el orden del panel */
export function splitProjects(items: Project[]): { featured: Project[]; rest: Project[] } {
  const featured = projectsWithCover(items).filter(isPublished).slice(0, MAX_FEATURED);
  return { featured, rest: items.filter((p) => !featured.includes(p)) };
}
