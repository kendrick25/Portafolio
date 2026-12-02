import { RevealOnScroll } from "../RevealOnScroll";
import { SectionTitle } from "../ui/SectionTitle";
import { SkillBadge } from "../ui/SkillBadge";
import { ImageGallery } from "../ui/ImageGallery";
import { getIcon } from "../../content/IconRegistry";
import { useContent } from "../../content/ContentContext";
import { resolveTheme } from "../../content/theme";

export const About = () => {
  const { content } = useContent();
  const about = content.about;
  const theme = resolveTheme(content);
  const t = theme.about;
  const EduIcon = getIcon(about.education.icon);
  const ExpIcon = getIcon(about.experience.icon);
  const FrontIcon = getIcon(about.skills.frontend.icon || "Monitor");
  const BackIcon = getIcon(about.skills.backend.icon || "Server");
  const hasImages = (about.images?.length ?? 0) > 0;

  const panelStyle = {
    borderColor: t.panelBorder,
    backgroundColor: t.panelBg,
  };

  const skillCard =
    "relative z-0 hover:z-10 p-6 rounded-xl border hover:-translate-y-1 transition-transform duration-150";

  return (
    <section id="about" className="py-24">
      <RevealOnScroll>
        <div className="max-w-5xl mx-auto px-4 mb-2">
          <SectionTitle iconName={about.titleIcon} theme={theme}>
            {about.title}
          </SectionTitle>

          <div
            className={`rounded-xl border overflow-hidden ${hasImages ? "" : "p-8"}`}
            style={panelStyle}
          >
            {hasImages && (
              <div className="w-full">
                <ImageGallery
                  images={about.images}
                  label="Acerca de mí"
                  flush
                />
              </div>
            )}

            <div className={hasImages ? "p-8" : ""}>
              <p
                className="leading-relaxed text-pretty"
                style={{ color: t.bodyText }}
              >
                {about.paragraph}
              </p>
            </div>
          </div>

          {/* Skills fuera del panel (mismo estilo que Educación / Experiencia) */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <div className={skillCard} style={panelStyle}>
              <h3
                className="text-xl font-semibold mb-4 tracking-tight inline-flex items-center gap-2"
                style={{ color: t.strong }}
              >
                {FrontIcon ? (
                  <FrontIcon
                    aria-hidden="true"
                    className="size-5"
                    style={{ color: t.eduIcon }}
                  />
                ) : null}
                {about.skills.frontend.label}
              </h3>
              <div className="flex flex-wrap gap-2">
                {about.skills.frontend.items.map((tech, i) => {
                  const t =
                    typeof tech === "string" ? { name: tech, icon: "" } : tech;
                  return (
                    <SkillBadge
                      key={t.name || i}
                      tone="blue"
                      theme={theme}
                      tech={tech}
                    >
                      {t.name}
                    </SkillBadge>
                  );
                })}
              </div>
            </div>
            <div className={skillCard} style={panelStyle}>
              <h3
                className="text-xl font-semibold mb-4 tracking-tight inline-flex items-center gap-2"
                style={{ color: t.strong }}
              >
                {BackIcon ? (
                  <BackIcon
                    aria-hidden="true"
                    className="size-5"
                    style={{ color: t.expIcon }}
                  />
                ) : null}
                {about.skills.backend.label}
              </h3>
              <div className="flex flex-wrap gap-2">
                {about.skills.backend.items.map((tech, i) => {
                  const t =
                    typeof tech === "string" ? { name: tech, icon: "" } : tech;
                  return (
                    <SkillBadge
                      key={t.name || i}
                      tone="blue"
                      theme={theme}
                      tech={tech}
                    >
                      {t.name}
                    </SkillBadge>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div
              className="relative z-0 hover:z-10 p-6 rounded-xl border hover:-translate-y-1 transition-transform duration-150"
              style={panelStyle}
            >
              <h3
                className="text-xl font-semibold mb-4 tracking-tight inline-flex items-center gap-2"
                style={{ color: t.strong }}
              >
                {EduIcon ? (
                  <EduIcon
                    aria-hidden="true"
                    className="size-5"
                    style={{ color: t.eduIcon }}
                  />
                ) : null}
                {about.education.title}
              </h3>
              <ul
                className="space-y-2 leading-relaxed"
                style={{ color: t.bodyText }}
              >
                {about.education.items.map((item, i) => (
                  <li key={`${item.strong}-${i}`}>
                    <strong style={{ color: t.strong }}>{item.strong}</strong>
                    {item.detail ? (
                      <span className="block" style={{ color: t.muted }}>
                        {item.detail}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
            <div
              className="relative z-0 hover:z-10 p-6 rounded-xl border hover:-translate-y-1 transition-transform duration-150"
              style={panelStyle}
            >
              <h3
                className="text-xl font-semibold mb-4 tracking-tight inline-flex items-center gap-2"
                style={{ color: t.strong }}
              >
                {ExpIcon ? (
                  <ExpIcon
                    aria-hidden="true"
                    className="size-5"
                    style={{ color: t.expIcon }}
                  />
                ) : null}
                {about.experience.title}
              </h3>
              <div
                className="space-y-4 leading-relaxed"
                style={{ color: t.bodyText }}
              >
                {(about.experience.items?.length
                  ? about.experience.items
                  : [
                      {
                        heading: about.experience.heading,
                        description: about.experience.description,
                      },
                    ]
                ).map((item, i) => (
                  <div key={`${item.heading || "exp"}-${i}`}>
                    <h4 className="font-semibold" style={{ color: t.strong }}>
                      {item.heading}
                    </h4>
                    <p style={{ color: t.muted }}>{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
};
