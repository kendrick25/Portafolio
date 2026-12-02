import { ArrowRight, ExternalLink } from "lucide-react";
import { ImageGallery } from "../ui/ImageGallery";
import { SkillBadge } from "../ui/SkillBadge";
import { useContent } from "../../content/ContentContext";
import { resolveTheme } from "../../content/theme";

export const ProjectCard = ({
  title,
  description,
  techs = [],
  images = [],
  href = "#",
  repo,
}) => {
  const { content } = useContent();
  const theme = resolveTheme(content);
  const t = theme.projects;
  const isExternal = href.startsWith("http");

  return (
    <article
      className="relative z-0 hover:z-10 rounded-xl border overflow-hidden transition-[transform,border-color,box-shadow] duration-150 hover:-translate-y-1 flex flex-col"
      style={{
        borderColor: t.cardBorder,
        backgroundColor: t.cardBg,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = t.hoverBorder;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = t.cardBorder;
      }}
    >
      <div className="w-full">
        <ImageGallery images={images} label={title} flush />
      </div>

      <div className="p-6">
        <h3
          className="text-xl font-semibold mb-2 tracking-tight"
          style={{ color: t.title }}
        >
          {title}
        </h3>
        <p
          className="mb-4 leading-relaxed text-pretty"
          style={{ color: t.body }}
        >
          {description}
        </p>
        <div className="flex flex-wrap gap-2 mb-4">
          {techs.map((tech, i) => {
            const t =
              typeof tech === "string"
                ? { name: tech, icon: "" }
                : tech;
            const key = t.name || i;
            return (
              <SkillBadge key={key} theme={theme} tech={tech}>
                {t.name}
              </SkillBadge>
            );
          })}
        </div>
        <div className="flex justify-end items-center">
          <a
            href={href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="inline-flex items-center gap-1.5 min-h-11 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
            style={{ color: t.link }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = t.linkHover;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = t.link;
            }}
          >
            Ver proyecto
            {repo ? (
              <ExternalLink aria-hidden="true" className="size-4" />
            ) : (
              <ArrowRight aria-hidden="true" className="size-4" />
            )}
          </a>
        </div>
      </div>
    </article>
  );
};
