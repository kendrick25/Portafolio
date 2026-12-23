import { useState } from "react";
import { ArrowRight, ExternalLink, ChevronDown } from "lucide-react";
import { CardLink, MediaCard } from "./MediaCard";
import { SkillBadgeList } from "../../../shared/presentation/ui/SkillBadge";
import { useContent } from "../../../cms/application";
import { ClampedText } from "./ClampedText";
import { useClamp } from "./useClamp";
import { ProjectModal } from "./ProjectModal";
import { Github } from "../../../shared/presentation/icons/BrandIcons";
import type { Project } from "../../../cms/domain/types";

type ProjectCardProps = Pick<Project, "title" | "description"> &
  Partial<Omit<Project, "id" | "title" | "description">>;

export const ProjectCard = ({
  title,
  description,
  techs = [],
  images = [],
  href = "",
  repo,
  github = "",
  showGithub = true,
  details,
}: ProjectCardProps) => {
  const { theme } = useContent();
  const t = theme.projects;
  const clamp = useClamp(2, description);
  const [modalOpen, setModalOpen] = useState(false);
  // Sin URL no hay a dónde llevar: «Ver proyecto» no se muestra
  const link = href?.trim();
  // Botón de GitHub: con URL del repositorio y sin ocultar en el panel
  const repoUrl = showGithub !== false ? github?.trim() : "";
  const project: Project = {
    id: title,
    title,
    description,
    techs,
    images,
    href,
    repo,
    github,
    showGithub,
    details,
  };

  return (
    <>
      <MediaCard tokens={t} title={title} images={images}>
        <h3
          className="text-xl font-semibold mb-2 tracking-tight"
          style={{ color: t.title }}
        >
          {title}
        </h3>
        <ClampedText clamp={clamp} color={t.body} className="mb-4">
          {description}
        </ClampedText>
        <SkillBadgeList
          techs={techs}
          tone="blue"
          theme={theme}
          className="flex flex-wrap gap-2 mb-4"
        />
        {/* «Leer más» abre el modal de detalle (no expande en la tarjeta) */}
        {/* min-h-11: el pie mide lo mismo aunque esté vacío (tarjetas alineadas) */}
        <div className="flex min-h-11 items-center gap-4 mt-auto">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            aria-haspopup="dialog"
            className="inline-flex min-h-11 items-center gap-1 rounded transition-colors [color:var(--link)] hover:[color:var(--link-h)] focus-visible:[color:var(--link-h)] focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ "--link": t.link, "--link-h": t.linkHover }}
          >
            Leer más
            <ChevronDown aria-hidden="true" className="size-4" />
          </button>
          {repoUrl || link ? (
            <div className="ml-auto flex items-center gap-3">
              {repoUrl ? (
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Repositorio de ${title} en GitHub`}
                  title="Ver en GitHub"
                  className="grid size-11 place-items-center rounded transition-colors [color:var(--link)] hover:[color:var(--link-h)] focus-visible:[color:var(--link-h)] focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ "--link": t.link, "--link-h": t.linkHover }}
                >
                  <Github className="size-5" />
                </a>
              ) : null}
              {link ? (
                <CardLink href={link} tokens={t} icon={repo ? ExternalLink : ArrowRight}>
                  Ver proyecto
                </CardLink>
              ) : null}
            </div>
          ) : null}
        </div>
      </MediaCard>
      <ProjectModal
        project={modalOpen ? project : null}
        tokens={t}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
};
