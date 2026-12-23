import { RevealOnScroll } from "../../../shared/presentation/ui/RevealOnScroll";
import { SectionTitle } from "../../../shared/presentation/ui/SectionTitle";
import { ProjectCard } from "../molecules/ProjectCard";
import { useSiteContent } from "../../../cms/application";
import { splitProjects } from "../../domain/featuredProjects";
import { CONTAINER } from "../../../shared/presentation/ui/layout";

export const Projects = () => {
  const { content, theme } = useSiteContent();
  const projects = content.projects;
  const { featured, rest } = splitProjects(projects.items);

  return (
    <section id="projects" className="py-24">
      <RevealOnScroll>
        <div className={CONTAINER}>
          <SectionTitle iconName={projects.titleIcon} theme={theme}>
            {projects.title}
          </SectionTitle>
          {/* Los publicados van en fila ancha; el resto en rejilla (si queda uno suelto, también ancho) */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {featured.map((project) => (
              <div key={project.id} className="md:col-span-2">
                <ProjectCard {...project} wide />
              </div>
            ))}
            {rest.map((project, i) => {
              const alone = rest.length % 2 === 1 && i === rest.length - 1;
              return (
                <div key={project.id} className={`grid ${alone ? "md:col-span-2" : ""}`}>
                  <ProjectCard {...project} wide={alone} />
                </div>
              );
            })}
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
};
