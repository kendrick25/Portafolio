import { getIcon } from "../../../shared/presentation/icons/IconRegistry";
import { withAlpha } from "../../../shared/application/theme/colorUtils";
import type { Theme } from "../../../shared/application/theme/defaultTheme";
import { isBlockHidden, useSiteContent, type ServiceSection } from "../../../cms/application";
import { subCardClass, subCardStyle, asPoints } from "../molecules/services/serviceStyles";
import { PointList } from "../molecules/services/PointList";
import { PriceNotice } from "../molecules/services/PriceNotice";
import { PlanCard } from "../molecules/services/PlanCard";

export function ServiceDetail({
  section,
  theme,
  idealLabel,
  priceNotice,
}: {
  section: ServiceSection;
  theme: Theme;
  idealLabel: string;
  priceNotice?: string;
}) {
  const { content } = useSiteContent();
  const shows = (part: "etl" | "extras" | "custom") => !isBlockHidden(content, `services.${section.id}.${part}`);
  const Icon = getIcon(section.icon);
  return (
    <div>
      <div className="flex items-start gap-3 mb-6">
        {Icon ? (
          <span
            className="size-9 rounded-lg grid place-items-center shrink-0 mt-0.5"
            style={{
              backgroundColor: withAlpha(theme.sectionTitle.to, 0.13),
              color: theme.sectionTitle.to,
            }}
          >
            <Icon aria-hidden="true" className="size-5" />
          </span>
        ) : null}
        <div>
          <h3
            className="text-xl font-semibold tracking-tight"
            style={{ color: theme.projects.title }}
          >
            {section.title}
          </h3>
          <p
            className="max-w-[65ch] text-base leading-relaxed mt-1"
            style={{ color: theme.projects.body }}
          >
            {section.description}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {section.plans?.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            theme={theme}
            idealLabel={idealLabel}
            subject={section.title}
            ctaLabel="Cotizar este plan"
            priceNotice={priceNotice}
          />
        ))}
      </div>

      {section.etlTitle && shows("etl") && (
        <div
          className="mt-8 pt-6 border-t"
          style={{ borderColor: theme.projects.cardBorder }}
        >
          <h4
            className="font-semibold mb-2"
            style={{ color: theme.projects.title }}
          >
            {section.etlTitle}
          </h4>
          <p className="text-sm mb-2" style={{ color: theme.projects.body }}>
            {section.etlIntro}
          </p>
          <PointList items={section.etlSteps?.map((step) => ({ title: step.plan, text: step.text }))} theme={theme} />
        </div>
      )}

      {section.customTitle && section.custom && shows("custom") && (
        <div
          className="mt-8 pt-6 border-t"
          style={{ borderColor: theme.projects.cardBorder }}
        >
          <h4
            className="font-semibold mb-2"
            style={{ color: theme.projects.title }}
          >
            {section.customTitle}
          </h4>
          <PointList items={asPoints(section.custom.points)} theme={theme} className="mb-3" />
          <p className="text-sm" style={{ color: theme.projects.body }}>
            {section.custom.time}
          </p>
          <p
            className="text-sm font-semibold"
            style={{ color: theme.sectionTitle.to }}
          >
            {section.custom.price}
          </p>
          <PriceNotice text={priceNotice} theme={theme} className="mt-2" />
        </div>
      )}

      {section.extras?.length && shows("extras") ? (
        <div
          className="mt-8 pt-6 border-t"
          style={{ borderColor: theme.projects.cardBorder }}
        >
          <h4
            className="font-semibold mb-3"
            style={{ color: theme.projects.title }}
          >
            {section.extrasTitle}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {section.extras.map((ex, i) => (
              <div
                key={i}
                className={subCardClass}
                style={subCardStyle(theme)}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <span
                    className="font-semibold text-sm"
                    style={{ color: theme.projects.title }}
                  >
                    {ex.name}
                  </span>
                  <span
                    className="text-sm font-medium tabular-nums"
                    style={{ color: theme.projects.title }}
                  >
                    {ex.price}
                  </span>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: theme.projects.body }}>
                  {ex.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
