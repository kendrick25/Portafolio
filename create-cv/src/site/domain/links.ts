// Enlaces de la web que dependen del destino.

/**
 * Atributos de un enlace a un documento (p. ej. el CV del hero):
 * PDF o URL externa → pestaña nueva (el PDF se ve en el visor del navegador, que ya permite
 * descargarlo o imprimirlo); otro archivo propio → `download` con su nombre.
 */
export function documentLinkProps(
  href: string
): { href: string; target?: string; rel?: string; download?: string | true } {
  if (/^https?:\/\//i.test(href) || /\.pdf(?:[?#]|$)/i.test(href)) {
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
