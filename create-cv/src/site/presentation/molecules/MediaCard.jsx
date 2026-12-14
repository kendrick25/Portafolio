import { ImageGallery } from "../../../shared/presentation/ui/ImageGallery";

/**
 * Armazón de tarjeta con galería arriba y cuerpo abajo (proyectos, certificados).
 * Hover vía variables CSS: sin handlers JS ni estilos inline mutados.
 * @param {{ tokens: { cardBorder: string, cardBg: string, hoverBorder: string },
 *   title: string, images?: unknown[], className?: string, children: React.ReactNode }} props
 */
/** @param {object} [props.collection] ver ImageGallery (modal que recorre varias tarjetas) */
export const MediaCard = ({ tokens, title, images = [], collection, className = "", children }) => (
  <article
    className={`relative z-0 hover:z-10 flex flex-col overflow-hidden rounded-xl border transition-[transform,border-color] duration-150 hover:-translate-y-1 [border-color:var(--card-b)] hover:[border-color:var(--card-bh)] focus-within:[border-color:var(--card-bh)] ${className}`}
    style={{
      "--card-b": tokens.cardBorder,
      "--card-bh": tokens.hoverBorder,
      backgroundColor: tokens.cardBg,
    }}
  >
    <div className="w-full shrink-0">
      <ImageGallery images={images} label={title} flush collection={collection} />
    </div>
    <div className="flex flex-1 flex-col p-6">{children}</div>
  </article>
);

/** Enlace de acción al pie de la tarjeta («Ver proyecto», «Ver certificado») */
export const CardLink = ({ href, tokens, icon: Icon, className = "", children }) => {
  const isExternal = href.startsWith("http");
  return (
    <a
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded transition-colors [color:var(--link)] hover:[color:var(--link-h)] focus-visible:[color:var(--link-h)] focus-visible:outline-2 focus-visible:outline-offset-2 ${className}`}
      style={{ "--link": tokens.link, "--link-h": tokens.linkHover }}
    >
      {children}
      {Icon ? <Icon aria-hidden="true" className="size-4" /> : null}
    </a>
  );
};
