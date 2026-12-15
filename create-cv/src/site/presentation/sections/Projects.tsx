import { RevealOnScroll } from "../../../shared/presentation/ui/RevealOnScroll";
import { SectionTitle } from "../../../shared/presentation/ui/SectionTitle";
import { ProjectCard } from "../molecules/ProjectCard";
import { useContent } from "../../../cms/application";
import { CONTAINER } from "../../../shared/presentation/ui/layout";

export const Projects = () => {
  const { content, theme } = useContent();
  const projects = content.projects;

  return (
    <section
      id="projects"
      className="min-h-screen flex items-center justify-center py-24"
    >
      <RevealOnScroll>
        <div className={CONTAINER}>
          <SectionTitle iconName={projects.titleIcon} theme={theme}>
            {projects.title}
          </SectionTitle>
          {/* items-start: al expandir una descripción («Leer más») solo crece esa tarjeta */}
          <div className="grid grid-cols-1 md:grid-cols-2 items-start gap-6">
            {projects.items.map((project) => (
              <ProjectCard key={project.id} {...project} />
            ))}
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
};
