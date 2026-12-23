// Enlaces de la web que dependen del destino.

/**
 * Atributos de un enlace de descarga (p. ej. el CV del hero):
 * archivo propio → `download` con su nombre; URL externa → pestaña nueva
 * (los navegadores ignoran `download` en otros dominios).
 */
export function downloadLinkProps(
  href: string
): { href: string; target?: string; rel?: string; download?: string | true } {
  if (/^https?:\/\//i.test(href)) {
    return { href, target: "_blank", rel: "noopener noreferrer" };
  }
  const file = (href.split(/[?#]/)[0] ?? "").split("/").pop() || "";
  let name = file;
  try {
    name = decodeURIComponent(file);
  } catch {
    /* nombre tal cual */
  }
  return { href, download: name || true };
}
