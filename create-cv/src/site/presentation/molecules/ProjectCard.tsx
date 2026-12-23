import { useState } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { CardLink, MediaCard } from "./MediaCard";
import { SkillBadgeList } from "../../../shared/presentation/ui/SkillBadge";
import { useSiteContent, type Project } from "../../../cms/application";
import { ClampedText } from "./ClampedText";
import { useClamp } from "./useClamp";
import { ProjectModal } from "./ProjectModal";
import { Github } from "../../../shared/presentation/icons/BrandIcons";

type ProjectCardProps = Pick<Project, "title" | "description"> &
  Partial<Omit<Project, "id" | "title" | "description">> & {
    /** Fila ancha para los proyectos publicados */
    wide?: boolean;
  };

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
  overview,
  facts,
  sections,
  wide = false,
}: ProjectCardProps) => {
  const { theme } = useSiteContent();
  const t = theme.projects;
  const clamp = useClamp(wide ? 4 : 2, description);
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
    overview,
    facts,
    sections,
  };

  return (
    <>
      <MediaCard tokens={t} title={title} images={images} wide={wide} suspended={modalOpen}>
        <h3
          className={`mb-2 font-semibold tracking-tight ${wide ? "text-2xl leading-tight" : "text-xl"}`}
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
        <div className={`flex min-h-11 items-center gap-4 ${wide ? "mt-auto lg:mt-0" : "mt-auto"}`}>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            aria-haspopup="dialog"
            className="inline-flex min-h-11 items-center gap-1 rounded text-sm font-medium underline decoration-current/30 underline-offset-4 transition-colors [color:var(--link)] hover:[color:var(--link-h)] focus-visible:[color:var(--link-h)] focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ "--link": t.link, "--link-h": t.linkHover }}
          >
            Leer más
            <span className="sr-only"> sobre {title}</span>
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
