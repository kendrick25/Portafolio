import { RevealOnScroll } from "../RevealOnScroll";
import { SectionTitle } from "../ui/SectionTitle";
import { ProjectCard } from "../molecules/ProjectCard";
import { useContent } from "../../content/ContentContext";
import { resolveTheme } from "../../content/theme";

export const Projects = () => {
  const { content } = useContent();
  const projects = content.projects;
  const theme = resolveTheme(content.theme);

  return (
    <section
      id="projects"
      className="min-h-screen flex items-center justify-center px-6 py-24"
    >
      <RevealOnScroll>
        <div className="max-w-5xl mx-auto px-4 w-full">
          <SectionTitle iconName={projects.titleIcon} theme={theme}>
            {projects.title}
          </SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.items.map((project) => (
              <ProjectCard key={project.id} {...project} />
            ))}
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
};
