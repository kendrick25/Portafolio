import { useState } from "react";
import { Globe } from "lucide-react";

/** Host de una URL (null si no es http(s) válida) */
export function siteHostname(href: string): string | null {
  try {
    const url = new URL(href);
    if (!/^https?:$/.test(url.protocol)) return null;
    return url.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

/** Favicon del sitio (estilo preview de markdown/links) */
export function siteFaviconUrl(href: string): string | null {
  const host = siteHostname(href);
  if (!host) return null;
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=32`;
}

/**
 * Icono del dominio de `href`. Si no hay URL http o el favicon falla,
 * muestra un globo (mismo hueco, sin salto de layout).
 */
export const SiteFavicon = ({
  href,
  className = "size-4",
}: {
  href: string;
  className?: string;
}) => {
  const src = siteFaviconUrl(href);
  const [broken, setBroken] = useState(false);

  if (!src || broken) {
    return <Globe aria-hidden="true" className={`${className} shrink-0 opacity-80`} />;
  }

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      width={16}
      height={16}
      loading="lazy"
      onError={() => setBroken(true)}
      className={`${className} shrink-0 rounded-[2px] object-contain`}
    />
  );
};
