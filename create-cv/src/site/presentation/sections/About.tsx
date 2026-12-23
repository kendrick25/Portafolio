import type { ReactNode } from "react";
import { RevealOnScroll } from "../../../shared/presentation/ui/RevealOnScroll";
import { SectionTitle } from "../../../shared/presentation/ui/SectionTitle";
import { SkillBadgeList } from "../../../shared/presentation/ui/SkillBadge";
import { ImageGallery } from "../../../shared/presentation/ui/ImageGallery";
import { getIcon } from "../../../shared/presentation/icons/IconRegistry";
import { useSiteContent, toSkillGroups } from "../../../cms/application";
import { CONTAINER } from "../../../shared/presentation/ui/layout";
import type { Theme } from "../../../shared/application/theme/defaultTheme";

/** Bloque de trayectoria: título con icono y filas separadas por líneas finas */
const Track = ({
  icon,
  iconColor,
  title,
  rows,
  tokens: t,
}: {
  icon: string;
  iconColor: string;
  title: string;
  rows: { heading?: string; detail?: ReactNode }[];
  tokens: Theme["about"];
}) => {
  const Icon = getIcon(icon);
  const shown = rows.filter((row) => row.heading || row.detail);
  if (!shown.length) return null;
  return (
    <div>
      <h3
        className="mb-4 flex items-center gap-2.5 text-xl font-semibold tracking-tight"
        style={{ color: t.strong }}
      >
        {Icon ? <Icon aria-hidden="true" className="size-5" style={{ color: iconColor }} /> : null}
        {title}
      </h3>
      <ul>
        {shown.map((row, i) => (
          <li key={`${row.heading}-${i}`} className="border-t py-4" style={{ borderColor: t.panelBorder }}>
            <p className="font-medium" style={{ color: t.strong }}>
              {row.heading}
            </p>
            {row.detail ? (
              <p className="mt-1 leading-relaxed" style={{ color: t.muted }}>
                {row.detail}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
};

export const About = () => {
  const { content, theme } = useSiteContent();
  const about = content.about;
  const t = theme.about;
  const skillGroups = toSkillGroups(about.skills);
  const hasImages = (about.images?.length ?? 0) > 0;
  const { items: jobs } = about.experience;
  const experience = jobs?.length
    ? jobs
    : [{ heading: about.experience.heading, description: about.experience.description }];

  return (
    <section id="about" className="py-24">
      <RevealOnScroll>
        <div className={CONTAINER}>
          <SectionTitle iconName={about.titleIcon} theme={theme}>
            {about.title}
          </SectionTitle>

          <div
            className={`grid grid-cols-1 items-center gap-8 lg:gap-14 ${
              hasImages && about.paragraph ? "lg:grid-cols-2 xl:gap-20" : ""
            }`}
          >
            {/* En móvil el medio va antes: el párrafo da paso a la tabla de tecnologías */}
            {hasImages ? (
              <div
                className="overflow-hidden rounded-xl border lg:order-2"
                style={{ borderColor: t.panelBorder }}
              >
                <ImageGallery images={about.images} label={about.title} flush fullscreen={false} />
              </div>
            ) : null}
            {about.paragraph ? (
              <p
                className="max-w-[62ch] text-lg leading-relaxed text-pretty"
                style={{ color: t.bodyText }}
              >
                {about.paragraph}
              </p>
            ) : null}
          </div>

          {/* Tecnologías: una fila por grupo, se recorre de un vistazo */}
          {skillGroups.length ? (
            <dl className="mt-14 border-b xl:grid xl:grid-cols-2 xl:gap-x-14" style={{ borderColor: t.panelBorder }}>
              {skillGroups.map((group) => {
                const GroupIcon = getIcon(group.icon);
                return (
                  <div
                    key={group.id}
                    className="grid grid-cols-1 gap-x-8 gap-y-3 border-t py-4 md:grid-cols-[17rem_minmax(0,1fr)] md:items-baseline"
                    style={{ borderColor: t.panelBorder }}
                  >
                    <dt
                      className="flex items-center gap-2.5 font-medium text-pretty"
                      style={{ color: t.strong }}
                    >
                      {GroupIcon ? (
                        <GroupIcon
                          aria-hidden="true"
                          className="size-4 shrink-0"
                          style={{ color: t.eduIcon }}
                        />
                      ) : null}
                      {group.label}
                    </dt>
                    <dd>
                      <SkillBadgeList techs={group.items} tone="blue" theme={theme} />
                    </dd>
                  </div>
                );
              })}
            </dl>
          ) : null}

          <div className="mt-14 grid grid-cols-1 gap-10 empty:hidden md:grid-cols-2 lg:gap-14">
            <Track
              icon={about.experience.icon}
              iconColor={t.expIcon}
              title={about.experience.title}
              tokens={t}
              rows={experience.map((x) => ({ heading: x.heading, detail: x.description }))}
            />
            <Track
              icon={about.education.icon}
              iconColor={t.eduIcon}
              title={about.education.title}
              tokens={t}
              rows={about.education.items.map((x) => ({ heading: x.strong, detail: x.detail }))}
            />
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
};
