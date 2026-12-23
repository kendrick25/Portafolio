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

/** Favicon del sitio (estilo preview de markdown/links) — raíz del dominio */
export function siteFaviconUrl(href: string): string | null {
  const host = siteHostname(href);
  if (!host) return null;
  // /favicon.ico en la raíz es lo que resuelven la mayoría de apps al compartir
  try {
    return `${new URL(href).origin}/favicon.ico`;
  } catch {
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=32`;
  }
}

/** Fallback de Google si la raíz no tiene favicon */
function googleFaviconUrl(href: string): string | null {
  const host = siteHostname(href);
  if (!host) return null;
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=32`;
}

/**
 * Icono del dominio de `href`. Intenta `/favicon.ico` del origen; si falla,
 * Google; si tampoco, un globo (mismo hueco, sin salto de layout).
 */
export const SiteFavicon = ({
  href,
  className = "size-4",
}: {
  href: string;
  className?: string;
}) => {
  const primary = siteFaviconUrl(href);
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  if (!primary) {
    return <Globe aria-hidden="true" className={`${className} shrink-0 opacity-80`} />;
  }

  if (stage === 2) {
    return <Globe aria-hidden="true" className={`${className} shrink-0 opacity-80`} />;
  }

  const src = stage === 0 ? primary : googleFaviconUrl(href);

  return (
    <img
      src={src ?? undefined}
      alt=""
      aria-hidden="true"
      width={16}
      height={16}
      loading="lazy"
      onError={() => setStage((s) => (s === 0 ? 1 : 2))}
      className={`${className} shrink-0 rounded-[2px] object-contain`}
    />
  );
};
