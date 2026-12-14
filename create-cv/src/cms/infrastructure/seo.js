/**
 * SEO generado en build/dev a partir del contenido del CMS (siteContent.json).
 * Lo usa vite.config.js: los rastreadores de redes sociales no ejecutan JS,
 * así que título, descripción, Open Graph y JSON-LD deben ir en el HTML.
 * Sin dependencias (Node y navegador).
 */

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

/** URL pública normalizada sin barra final, o "" si no es http(s) */
export function normalizeSiteUrl(raw) {
  try {
    const url = new URL(String(raw || "").trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return url.href.replace(/\/+$/, "");
  } catch {
    return "";
  }
}

/** Ruta pública o URL → absoluta (si hay siteUrl); "" si no se puede */
function absoluteUrl(pathOrUrl, siteUrl) {
  const value = String(pathOrUrl || "").trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  return siteUrl && value.startsWith("/") ? `${siteUrl}${value}` : "";
}

/** Perfiles reales (http/https con ruta); descarta mailto y portadas genéricas */
function profileLinks(socials) {
  return (socials || [])
    .map((s) => s?.href)
    .filter((href) => {
      try {
        const url = new URL(href);
        return /^https?:$/.test(url.protocol) && url.pathname.replace(/\/+$/, "") !== "";
      } catch {
        return false;
      }
    });
}

const brandName = (brand) =>
  [brand?.prefix, brand?.middle, brand?.suffix].filter(Boolean).join("");

/**
 * Etiquetas <head> para el contenido dado.
 * @param {Record<string, any>} content siteContent.json
 * @returns {string} HTML
 */
export function buildSeoHead(content) {
  const meta = content?.meta || {};
  const siteUrl = normalizeSiteUrl(meta.siteUrl);
  const title = meta.title || "Portafolio";
  const description = meta.description || "";
  const favicon = meta.favicon || "/vite.svg";
  const image = absoluteUrl(meta.image, siteUrl);
  const siteName = brandName(content?.brand) || title;
  const themeColor = content?.theme?.page?.background;

  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<link rel="icon"${/\.svg($|\?)/i.test(favicon) ? ' type="image/svg+xml"' : ""} href="${escapeHtml(favicon)}" />`,
    themeColor ? `<meta name="theme-color" content="${escapeHtml(themeColor)}" />` : "",
    meta.author ? `<meta name="author" content="${escapeHtml(meta.author)}" />` : "",
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="es_ES" />`,
    `<meta property="og:site_name" content="${escapeHtml(siteName)}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    siteUrl ? `<meta property="og:url" content="${escapeHtml(`${siteUrl}/`)}" />` : "",
    siteUrl ? `<link rel="canonical" href="${escapeHtml(`${siteUrl}/`)}" />` : "",
    image ? `<meta property="og:image" content="${escapeHtml(image)}" />` : "",
    `<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    image ? `<meta name="twitter:image" content="${escapeHtml(image)}" />` : "",
  ];

  if (meta.author) {
    const person = {
      "@context": "https://schema.org",
      "@type": "Person",
      name: meta.author,
      ...(siteUrl ? { url: `${siteUrl}/` } : {}),
      ...(image ? { image } : {}),
      ...(profileLinks(content?.footer?.socials).length
        ? { sameAs: profileLinks(content.footer.socials) }
        : {}),
    };
    // "<" escapado: el JSON no puede cerrar el <script>
    const json = JSON.stringify(person).replace(/</g, "\\u003c");
    tags.push(`<script type="application/ld+json">${json}</script>`);
  }

  return tags.filter(Boolean).join("\n    ");
}

/** robots.txt: todo indexable; enlaza el sitemap si hay URL pública */
export function buildRobots(content) {
  const siteUrl = normalizeSiteUrl(content?.meta?.siteUrl);
  return `User-agent: *\nAllow: /\n${siteUrl ? `\nSitemap: ${siteUrl}/sitemap.xml\n` : ""}`;
}

/** sitemap.xml de una sola página; null si no hay URL pública */
export function buildSitemap(content, lastmod = new Date()) {
  const siteUrl = normalizeSiteUrl(content?.meta?.siteUrl);
  if (!siteUrl) return null;
  const day = lastmod.toISOString().slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${escapeHtml(`${siteUrl}/`)}</loc>
    <lastmod>${day}</lastmod>
  </url>
</urlset>
`;
}
