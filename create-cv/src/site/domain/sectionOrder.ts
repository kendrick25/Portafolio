// Qué secciones se ven en la página, en qué orden, y qué enlaces siguen teniendo destino.
import {
  isSectionHidden,
  linkedSection,
  sectionOrder,
  type PageSectionId,
  type Content,
  type NavLink,
} from "../../cms/application/contract";

/** Secciones visibles, en el orden del panel */
export const visibleSections = (content: Content): PageSectionId[] =>
  sectionOrder(content).filter((id) => !isSectionHidden(content, id));

/** false si el enlace lleva a una sección oculta: no debe mostrarse */
export function hasTarget(content: Content, href: string | null | undefined): boolean {
  const id = linkedSection(href);
  return id === null || !isSectionHidden(content, id);
}

/** Enlaces del menú: sin los ocultos ni los que llevan a una sección oculta */
export const visibleNav = (content: Content): NavLink[] =>
  (content.nav || []).filter((link) => link && !link.hidden && hasTarget(content, link.href));

/** Icono de un enlace del menú: el suyo o, si no tiene, el del título de su sección */
export function navIcon(content: Content, link: NavLink): string {
  const id = linkedSection(link.href);
  return link.icon || (id ? content[id].titleIcon : "");
}
