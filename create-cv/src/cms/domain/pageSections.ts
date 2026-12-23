// Orden y visibilidad de las secciones de la página (panel → lista de secciones).
// Mismo modelo que MICRO-APP: { order, hidden }. Lo que falta en `hidden` es visible y una
// sección nueva en código sale al final. Inicio y footer no entran: van siempre fijos.
import type { Content, NavLink } from "./types";

/** Ids de sección (= ancla `#id`), en su orden por defecto */
export const PAGE_SECTIONS = ["about", "projects", "certificates", "services", "contact"] as const;

export type PageSectionId = (typeof PAGE_SECTIONS)[number];

type SectionsSource = Pick<Content, "nav" | "sections">;

const isPageSection = (id: string): id is PageSectionId => (PAGE_SECTIONS as readonly string[]).includes(id);

/** Sección de la página a la que lleva un enlace `#id`, o null */
export function linkedSection(href: string | null | undefined): PageSectionId | null {
  const id = href?.startsWith("#") ? href.slice(1) : "";
  return isPageSection(id) ? id : null;
}

const navSections = (nav: NavLink[] | undefined): PageSectionId[] =>
  (nav ?? []).flatMap((link) => linkedSection(link?.href) ?? []);

/** Todas las secciones en su orden: el guardado o, si aún no hay, el de la navegación */
export function sectionOrder({ nav, sections }: SectionsSource): PageSectionId[] {
  const saved = (sections?.order ?? []).filter(isPageSection);
  return [...new Set([...(saved.length ? saved : navSections(nav)), ...PAGE_SECTIONS])];
}

/**
 * Recoloca los elementos que tienen clave en `order` para que sigan ese orden, usando solo
 * los huecos que ya ocupaban: el resto de la lista no se mueve.
 */
function followOrder<T, K>(items: readonly T[], keyOf: (item: T) => K | null, order: readonly K[]): T[] {
  const rank = (item: T) => {
    const key = keyOf(item);
    return key === null ? -1 : order.indexOf(key);
  };
  const sorted = items.filter((item) => rank(item) >= 0).sort((a, b) => rank(a) - rank(b));
  let next = 0;
  return items.map((item) => (rank(item) >= 0 ? sorted[next++]! : item));
}

/** Cambia el orden de las secciones; los enlaces del menú lo siguen */
export const withSectionOrder = (content: Content, order: PageSectionId[]): Content => ({
  ...content,
  sections: { ...content.sections, order },
  nav: followOrder(content.nav, (link) => linkedSection(link?.href), order),
});

/** Cambia el menú; las secciones siguen el orden de sus enlaces */
export const withNav = (content: Content, nav: NavLink[]): Content => ({
  ...content,
  nav,
  sections: {
    ...content.sections,
    order: followOrder(sectionOrder(content), (id) => id, [...new Set(navSections(nav))]),
  },
});

export const isSectionHidden = ({ sections }: Pick<Content, "sections">, id: PageSectionId): boolean =>
  Boolean(sections?.hidden?.includes(id));

export function withSectionHidden(content: Content, id: PageSectionId, hidden: boolean): Content {
  const others = (content.sections?.hidden ?? []).filter((other) => other !== id);
  return { ...content, sections: { ...content.sections, hidden: hidden ? [...others, id] : others } };
}
