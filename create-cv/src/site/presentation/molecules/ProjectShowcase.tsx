import { useState } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useSiteContent } from "../../../cms/application";
import { ImageGallery } from "../../../shared/presentation/ui/ImageGallery";
import { siteHostname } from "../../../shared/presentation/ui/SiteFavicon";
import { onSectionLinkClick } from "../navigate";
import { isPublished, projectsWithCover } from "../../domain/featuredProjects";
import { hasTarget } from "../../domain/sectionOrder";

/** Lo que se ve cada portada, sea imagen o vídeo (un vídeo entero tardaría demasiado en pasar) */
const COVER_MS = 7000;

/**
 * Ventana del hero: las portadas de los proyectos van pasando solas, con el nombre del
 * proyecto y su enlace al pie. Sale de «Proyectos», en el orden del panel.
 */
export const ProjectShowcase = ({ className = "" }: { className?: string }) => {
  const { content, theme } = useSiteContent();
  const projects = projectsWithCover(content.projects.items);
  const [index, setIndex] = useState(0);
  const active = projects[index] ?? projects[0];
  if (!active) return null;

  const t = theme.projects;
  const covers = projects.map((p) => ({ ...p.images[0]!, alt: p.title }));
  const published = isPublished(active);
  const href = published ? active.href : hasTarget(content, "#projects") ? "#projects" : undefined;

  return (
    <div
      className={`overflow-hidden rounded-xl border shadow-[0_16px_36px_rgba(0,0,0,0.14)] ${className}`}
      style={{ borderColor: t.hoverBorder, backgroundColor: theme.page.background }}
    >
      <ImageGallery
        images={covers}
        label="portadas de proyectos"
        flush
        slideMs={COVER_MS}
        onIndexChange={setIndex}
        collection={{ items: covers.map((c) => ({ ...c, caption: c.alt })), offset: 0 }}
      />
      <a
        // Sin destino (proyecto sin web y «Proyectos» oculta) queda solo el nombre
        href={href}
        target={published ? "_blank" : undefined}
        rel={published ? "noopener noreferrer" : undefined}
        onClick={onSectionLinkClick}
        className="group flex min-h-12 items-center gap-4 border-t px-4 text-[13px] sm:gap-2 transition-colors duration-150 [color:var(--c)] hover:[color:var(--ch)] focus-visible:-outline-offset-2"
        style={{ borderColor: t.cardBorder, "--c": t.link, "--ch": t.linkHover }}
      >
        {/* En móvil, el enlace va debajo del nombre: juntos no caben */}
        <span className="flex min-w-0 flex-1 items-center justify-between gap-x-4 gap-y-0.5 max-sm:flex-col max-sm:items-start max-sm:py-2.5">
          {/* key: el texto entra con la portada */}
          <span
            key={active.id}
            className="max-w-full min-w-0 truncate font-medium transition-opacity duration-500 starting:opacity-0"
            style={{ color: t.title }}
          >
            {active.title}
          </span>
          {href ? (
            <span className="max-w-full min-w-0 truncate font-mono sm:shrink-0">
              {published ? (siteHostname(active.href) ?? active.href) : "Ver en proyectos"}
            </span>
          ) : null}
        </span>
        {href ? (
          <span className="shrink-0">
            {published ? (
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            ) : (
              <ArrowDown
                aria-hidden="true"
                className="size-4 transition-transform duration-150 group-hover:translate-y-0.5"
              />
            )}
          </span>
        ) : null}
      </a>
    </div>
  );
};
