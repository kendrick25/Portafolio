import { CircleDot, ScrollText, Target } from "lucide-react";
import { MasterDetailList } from "../../../shared/presentation/ui/MasterDetailList";
import { SERVICE_INFO_GROUPS, isBlockHidden, useSiteContent, type ServicesContent } from "../../../cms/application";
import { withAlpha } from "../../../shared/application/theme/colorUtils";
import type { Theme } from "../../../shared/application/theme/defaultTheme";
import { subCardClass, subCardStyle, asPoints } from "../molecules/services/serviceStyles";
import { InfoHeading } from "../molecules/services/InfoHeading";
import { PointList } from "../molecules/services/PointList";

export function ServicesInfo({ s, theme }: { s: ServicesContent; theme: Theme }) {
  const { content } = useSiteContent();
  const accent = theme.sectionTitle.to;
  const groups = SERVICE_INFO_GROUPS.filter(({ id }) => !isBlockHidden(content, `services.${id}`));
  if (!groups.length) return null;

  const renderGroup = (id: (typeof SERVICE_INFO_GROUPS)[number]["id"]) => {
    switch (id) {
      case "notIncluded":
        return (
          <div>
            <InfoHeading icon={CircleDot} iconColor={theme.contact.error} theme={theme}>
              {s.notIncluded.title}
            </InfoHeading>
            <p className="text-sm mb-3" style={{ color: theme.projects.body }}>
              {s.notIncluded.description}
            </p>
            <PointList items={asPoints(s.notIncluded.items)} theme={theme} />
          </div>
        );
      case "process":
        return (
          <div>
            <InfoHeading icon={Target} iconColor={accent} theme={theme}>
              {s.process.title}
            </InfoHeading>
            <PointList items={s.process.steps} theme={theme} />
          </div>
        );
      case "conditions":
        return (
          <div>
            <InfoHeading icon={ScrollText} iconColor={accent} theme={theme}>
              {s.conditions.title}
            </InfoHeading>
            <PointList items={asPoints(s.conditions.general)} theme={theme} className="mb-5" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {s.conditions.byService?.map((c, i) => (
                <div
                  key={`${c.service}-${i}`}
                  className={`${subCardClass} text-sm`}
                  style={{ ...subCardStyle(theme), color: theme.projects.body }}
                >
                  <strong style={{ color: theme.projects.title }}>{c.service}: </strong>
                  {c.text}
                </div>
              ))}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <MasterDetailList
      title={s.labels?.info}
      icon={Target}
      items={groups}
      onChange={() => {}}
      selectOnly
      minimal
      detailHeader={false}
      palette={{
        border: theme.projects.cardBorder,
        surface: theme.projects.cardBg,
        panel: theme.page.background,
        text: theme.projects.title,
        muted: theme.projects.body,
        accent: accent,
        accentSoft: withAlpha(accent, 0.12),
      }}
      getItemId={(item) => item.id}
      getItemLabel={(item) => item.label}
      emptyMessage={s.labels?.infoEmpty}
      renderItem={(group) => (
        <div style={{ color: theme.projects.body }}>
          {renderGroup(group.id)}
        </div>
      )}
    />
  );
}
