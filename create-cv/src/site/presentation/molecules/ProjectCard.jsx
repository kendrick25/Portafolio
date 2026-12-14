import { ArrowRight, ExternalLink } from "lucide-react";
import { CardLink, MediaCard } from "./MediaCard";
import { SkillBadgeList } from "../../../shared/presentation/ui/SkillBadge";
import { useContent } from "../../../cms/application";

export const ProjectCard = ({
  title,
  description,
  techs = [],
  images = [],
  href = "#",
  repo,
}) => {
  const { theme } = useContent();
  const t = theme.projects;

  return (
    <MediaCard tokens={t} title={title} images={images}>
      <h3
        className="text-xl font-semibold mb-2 tracking-tight"
        style={{ color: t.title }}
      >
        {title}
      </h3>
      <p className="mb-4 leading-relaxed text-pretty" style={{ color: t.body }}>
        {description}
      </p>
      <SkillBadgeList
        techs={techs}
        tone="blue"
        theme={theme}
        className="flex flex-wrap gap-2 mb-4"
      />
      <div className="flex justify-end items-center mt-auto">
        <CardLink href={href} tokens={t} icon={repo ? ExternalLink : ArrowRight}>
          Ver proyecto
        </CardLink>
      </div>
    </MediaCard>
  );
};
