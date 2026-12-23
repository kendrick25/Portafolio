import { useRef } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, ExternalLink, X } from "lucide-react";
import { useBodyScrollLock } from "../../../shared/presentation/hooks/scroll";
import { useModalFocus } from "../../../shared/presentation/hooks/focus";
import { ImageGallery } from "../../../shared/presentation/ui/ImageGallery";
import { SkillBadgeList } from "../../../shared/presentation/ui/SkillBadge";
import { SiteFavicon, siteHostname } from "../../../shared/presentation/ui/SiteFavicon";
import { Github } from "../../../shared/presentation/icons/BrandIcons";
import { useSiteContent, type Project } from "../../../cms/application";
import type { Theme } from "../../../shared/application/theme/defaultTheme";

type ProjectTokens = Theme["projects"];

/** Sin líneas vacías: el panel guarda el texto tal como se escribe */
const clean = (lines: string[] = []) => lines.map((line) => line.trim()).filter(Boolean);

/** Apartado con sus puntos; la marca usa el acento del tema */
const PointList = ({ title, items, tokens }: { title: string; items: string[]; tokens: ProjectTokens }) => (
  <section>
    <h3 className="mb-2.5 text-base font-semibold tracking-tight" style={{ color: tokens.title }}>
      {title}
    </h3>
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="relative pl-5 text-pretty">
          <span
            aria-hidden="true"
            className="absolute top-[0.65em] left-0.5 size-1.5 rounded-full"
            style={{ backgroundColor: tokens.linkHover }}
          />
          {item}
        </li>
      ))}
    </ul>
  </section>
);

/**
 * Modal de detalle de proyecto («Leer más»): portal a body, cierra con X / fondo / Escape.
 * Desde lg, galería y ficha a la izquierda (fijas) y el texto a la derecha; en móvil van
 * galería, texto y ficha. Todo sale del CMS y cada bloque vacío se omite.
 */
export const ProjectModal = ({
  project,
  tokens,
  onClose,
  closeLabel = "Cerrar",
  detailsLabel = "Puntos clave",
  techsLabel = "Tecnologías",
  siteLabel = "Ver sitio",
  repoLabel = "Ver repositorio",
}: {
  /** null = cerrado */
  project: Project | null;
  tokens: ProjectTokens;
  onClose: () => void;
  closeLabel?: string;
  detailsLabel?: string;
  techsLabel?: string;
  siteLabel?: string;
  repoLabel?: string;
}) => {
  const { theme } = useSiteContent();
  const dialogRef = useRef<HTMLDivElement>(null);
  useBodyScrollLock(Boolean(project));
  useModalFocus(dialogRef, Boolean(project), onClose);

  if (!project) return null;

  const link = project.href?.trim();
  const repoUrl =
    project.showGithub !== false ? project.github?.trim() : "";
  const overview = clean((project.overview?.trim() || project.description).split("\n"));
  const details = clean(project.details);
  const facts = (project.facts ?? []).filter((fact) => fact.label.trim() && fact.value.trim());
  const sections = (project.sections ?? [])
    .map(({ title, items }) => ({ title: title.trim(), items: clean(items) }))
    .filter(({ title, items }) => title && items.length > 0);
  const images = project.images ?? [];
  const techs = project.techs ?? [];

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-[65] grid place-items-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" />

      <div
        className={`relative z-1 flex max-h-[92dvh] w-full ${images.length > 0 ? "max-w-3xl lg:max-w-6xl" : "max-w-3xl"} flex-col overflow-hidden rounded-xl border shadow-[0_20px_50px_rgba(0,0,0,0.5)]`}
        style={{
          borderColor: tokens.cardBorder,
          // Opaco: cardBg es translúcido y dejaría ver la página
          backgroundColor: theme.page.background,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-4 border-b py-3 pr-3 pl-5 sm:pl-7" style={{ borderColor: tokens.cardBorder }}>
          <h2
            id="project-modal-title"
            className="min-w-0 flex-1 pt-1.5 text-xl font-semibold tracking-tight text-balance sm:text-2xl"
            style={{ color: tokens.title }}
          >
            {project.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ color: tokens.title }}
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        {/* tabIndex: sin enlaces dentro, el teclado también debe poder desplazar el texto */}
        <div
          tabIndex={0}
          role="region"
          aria-label={`Detalle de ${project.title}`}
          className={`min-h-0 overflow-y-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 ${
            images.length > 0
              ? "flex flex-col gap-6 pb-6 lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start lg:gap-9 lg:p-7"
              : "flex flex-col gap-6 px-5 py-6 sm:px-7"
          }`}
          style={{ color: tokens.body }}
        >
          {/* En móvil `contents` deja intercalar el texto entre la galería y la ficha */}
          <div className="contents lg:sticky lg:top-0 lg:grid lg:gap-6">
            {images.length > 0 ? (
              <div className="shrink-0 overflow-hidden lg:rounded-lg">
                <ImageGallery images={images} label={project.title} flush />
              </div>
            ) : null}

            {facts.length > 0 || techs.length > 0 ? (
              <div className={`order-2 grid gap-6 text-sm ${images.length > 0 ? "px-5 sm:px-7 lg:px-0" : ""}`}>
                {facts.length > 0 ? (
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                    {facts.map((fact, i) => (
                      <div key={i}>
                        <dt className="text-xs opacity-80">{fact.label}</dt>
                        <dd className="mt-0.5 font-medium text-pretty" style={{ color: tokens.title }}>
                          {fact.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                {techs.length > 0 ? (
                  <section>
                    <h3 className="mb-2 text-xs opacity-80">{techsLabel}</h3>
                    <SkillBadgeList techs={techs} tone="blue" theme={theme} className="flex flex-wrap gap-2" />
                  </section>
                ) : null}
              </div>
            ) : null}
          </div>

          <div
            className={`order-1 grid gap-7 text-[0.95rem] leading-relaxed ${images.length > 0 ? "px-5 sm:px-7 lg:px-0" : ""}`}
          >
            <div className="space-y-3 text-base text-pretty">
              {overview.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
            {details.length > 0 ? <PointList title={detailsLabel} items={details} tokens={tokens} /> : null}
            {sections.map((section, i) => (
              <PointList key={i} {...section} tokens={tokens} />
            ))}
          </div>
        </div>

        <div
          className="flex flex-wrap items-center justify-end gap-x-5 gap-y-1 border-t px-5 py-2.5 sm:px-7"
          style={{ borderColor: tokens.cardBorder }}
        >
          {repoUrl ? (
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              title={siteHostname(repoUrl) ?? repoUrl}
              className="inline-flex min-h-11 items-center gap-2 rounded transition-colors [color:var(--link)] hover:[color:var(--link-h)] focus-visible:[color:var(--link-h)] focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ "--link": tokens.link, "--link-h": tokens.linkHover }}
            >
              <Github aria-hidden="true" className="size-4 shrink-0" />
              <span className="inline-flex flex-col items-start leading-tight">
                <span>{repoLabel}</span>
                {siteHostname(repoUrl) ? (
                  <span className="text-xs opacity-70">{siteHostname(repoUrl)}</span>
                ) : null}
              </span>
            </a>
          ) : null}
          {link ? (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              title={siteHostname(link) ?? link}
              className="inline-flex min-h-11 items-center gap-2 rounded transition-colors [color:var(--link)] hover:[color:var(--link-h)] focus-visible:[color:var(--link-h)] focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ "--link": tokens.link, "--link-h": tokens.linkHover }}
            >
              <SiteFavicon href={link} className="size-4" />
              <span className="inline-flex flex-col items-start leading-tight">
                <span>{siteLabel}</span>
                {siteHostname(link) ? (
                  <span className="text-xs opacity-70">{siteHostname(link)}</span>
                ) : null}
              </span>
              {project.repo ? (
                <ExternalLink aria-hidden="true" className="size-4" />
              ) : (
                <ArrowRight aria-hidden="true" className="size-4" />
              )}
            </a>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            className="ml-auto min-h-11 rounded-full border px-5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              borderColor: tokens.cardBorder,
              color: tokens.title,
            }}
          >
            {closeLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
