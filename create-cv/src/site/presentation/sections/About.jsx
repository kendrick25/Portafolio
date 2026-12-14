import { RevealOnScroll } from "../../../shared/presentation/ui/RevealOnScroll";
import { SectionTitle } from "../../../shared/presentation/ui/SectionTitle";
import { SkillBadgeList } from "../../../shared/presentation/ui/SkillBadge";
import { ImageGallery } from "../../../shared/presentation/ui/ImageGallery";
import { getIcon } from "../../../shared/presentation/icons/IconRegistry";
import { useContent } from "../../../cms/application";
import { CONTAINER } from "../../../shared/presentation/ui/layout";
import { toSkillGroups } from "../../../cms/domain/skills";

export const About = () => {
  const { content, theme } = useContent();
  const about = content.about;
  const t = theme.about;
  const EduIcon = getIcon(about.education.icon);
  const ExpIcon = getIcon(about.experience.icon);
  const skillGroups = toSkillGroups(about.skills);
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
        <div className={`${CONTAINER} mb-2`}>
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
                  label={about.title}
                  flush
                  fullscreen={false}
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
          {skillGroups.length ? (
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
              {skillGroups.map((group, i) => {
                const GroupIcon = getIcon(group.icon);
                return (
                  <div key={group.id} className={skillCard} style={panelStyle}>
                    <h3
                      className="text-xl font-semibold mb-4 tracking-tight inline-flex items-center gap-2"
                      style={{ color: t.strong }}
                    >
                      {GroupIcon ? (
                        <GroupIcon
                          aria-hidden="true"
                          className="size-5"
                          // Alterna los dos acentos del tema (antes: Frontend / Backend)
                          style={{ color: i % 2 ? t.expIcon : t.eduIcon }}
                        />
                      ) : null}
                      {group.label}
                    </h3>
                    <SkillBadgeList techs={group.items} tone="blue" theme={theme} />
                  </div>
                );
              })}
            </div>
          ) : null}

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
