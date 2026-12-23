import { useRef } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, ExternalLink, X } from "lucide-react";
import { useBodyScrollLock } from "../../../shared/presentation/hooks/scroll";
import { useModalFocus } from "../../../shared/presentation/hooks/focus";
import { SkillBadgeList } from "../../../shared/presentation/ui/SkillBadge";
import { SiteFavicon, siteHostname } from "../../../shared/presentation/ui/SiteFavicon";
import { Github } from "../../../shared/presentation/icons/BrandIcons";
import type { Project } from "../../../cms/domain/types";
import type { Theme } from "../../../shared/application/theme/defaultTheme";

type ProjectTokens = Theme["projects"];

/**
 * Modal de detalle de proyecto («Leer más»). Esqueleto al estilo LegalModal:
 * portal a body, cierra con X / fondo / Escape. El contenido se inyecta
 * (description + details + techs + links registrados en el CMS).
 */
export const ProjectModal = ({
  project,
  tokens,
  onClose,
  closeLabel = "Cerrar",
  detailsLabel = "Detalles",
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
  const dialogRef = useRef<HTMLDivElement>(null);
  useBodyScrollLock(Boolean(project));
  useModalFocus(dialogRef, Boolean(project), onClose);

  if (!project) return null;

  const link = project.href?.trim();
  const repoUrl =
    project.showGithub !== false ? project.github?.trim() : "";
  const details = (project.details ?? []).filter((d) => d.trim());
  const techs = project.techs ?? [];

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-[65] grid place-items-center p-5"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" />

      <div
        className="relative z-1 flex max-h-[90dvh] w-[min(100%,48rem)] flex-col overflow-hidden rounded-xl border bg-zinc-950 text-gray-100 shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
        style={{
          borderColor: tokens.cardBorder,
          backgroundColor: tokens.cardBg,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-4 border-b px-6 py-3" style={{ borderColor: tokens.cardBorder }}>
          <h2
            id="project-modal-title"
            className="min-w-0 flex-1 pt-1.5 text-lg font-semibold tracking-tight"
            style={{ color: tokens.title }}
          >
            {project.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="grid size-9 shrink-0 place-items-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 pr-8 text-[0.95rem] leading-relaxed" style={{ color: tokens.body }}>
          <p className="mb-5 text-pretty">{project.description}</p>

          {details.length > 0 ? (
            <section className="mb-5">
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide" style={{ color: tokens.title }}>
                {detailsLabel}
              </h3>
              <ul className="list-disc space-y-1.5 pl-5">
                {details.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {techs.length > 0 ? (
            <section className="mb-2">
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide" style={{ color: tokens.title }}>
                {techsLabel}
              </h3>
              <SkillBadgeList techs={techs} tone="blue" theme={undefined} className="flex flex-wrap gap-2" />
            </section>
          ) : null}
        </div>

        <div
          className="flex flex-wrap items-center justify-end gap-3 border-t px-6 py-3"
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
            className="ml-auto min-h-11 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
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
