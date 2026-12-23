// Orden de las secciones de la página: el de la navegación del panel.
// Header, hero y footer no entran: van siempre fijos (arriba / abajo).

/**
 * Ids de sección ordenados como los enlaces `#id` de la navegación.
 * Las secciones que no están en la navegación no desaparecen: van al final,
 * en su orden por defecto. Los enlaces a ids desconocidos se ignoran.
 * @param sectionIds orden por defecto
 */
export function orderSections(
  nav: ({ href?: string } | null | undefined)[] | null | undefined,
  sectionIds: string[]
): string[] {
  const known = new Set(sectionIds);
  const fromNav: string[] = [];
  for (const item of nav || []) {
    const id = typeof item?.href === "string" && item.href.startsWith("#") ? item.href.slice(1) : "";
    if (known.has(id) && !fromNav.includes(id)) fromNav.push(id);
  }
  return [...fromNav, ...sectionIds.filter((id) => !fromNav.includes(id))];
}
