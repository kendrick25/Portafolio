// Sección Servicios digitales: tabs por servicio + MasterDetailList final
import { useState, type CSSProperties, type ReactNode } from "react";
import { Check, CircleDot, Clock, Rocket, ScrollText, Target } from "lucide-react";
import { RevealOnScroll } from "../../../shared/presentation/ui/RevealOnScroll";
import { SectionTitle } from "../../../shared/presentation/ui/SectionTitle";
import { MasterDetailList } from "../../../shared/presentation/ui/MasterDetailList";
import { getIcon } from "../../../shared/presentation/icons/IconRegistry";
import { SERVICE_INFO_GROUPS, useContent } from "../../../cms/application";
import { withAlpha } from "../../../shared/application/theme/colorUtils";
import { handleTablistKeyDown } from "../../../shared/presentation/hooks/focus";
import { CONTAINER } from "../../../shared/presentation/ui/layout";
import { selectContactPlan } from "../navigate";
import type { IconComponent } from "../../../shared/presentation/icons/IconRegistry";
import type { Theme } from "../../../shared/application/theme/defaultTheme";
import type {
  ServiceCombo,
  ServicePlan,
  ServiceSection,
  ServicesContent,
} from "../../../cms/domain/types";

/** Sub-tarjeta legible en claro y oscuro: superficie de página + acento a la izquierda */
const subCardClass = "rounded-lg border border-l-[3px] p-3";
const subCardStyle = (theme: Theme): CSSProperties => ({
  borderColor: theme.projects.cardBorder,
  borderLeftColor: theme.sectionTitle.to,
  backgroundColor: theme.page.background,
});

/** Encabezado de un grupo de Información: icono + título */
function InfoHeading({
  icon: Icon,
  iconColor,
  theme,
  children,
}: {
  icon: IconComponent;
  iconColor: string;
  theme: Theme;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <Icon aria-hidden="true" className="size-4 shrink-0" style={{ color: iconColor }} />
      <h4 className="font-bold" style={{ color: theme.projects.title }}>
        {children}
      </h4>
    </div>
  );
}

function PlanCard({
  plan,
  theme,
  idealLabel,
  subject,
  ctaLabel,
}: {
  plan: ServicePlan;
  theme: Theme;
  idealLabel: string;
  /** Título del servicio (asunto del formulario de contacto) */
  subject: string;
  ctaLabel: string;
}) {
  const accent = theme.sectionTitle.to;
  const featured = Boolean(plan.featured);
  return (
    <article
      className="relative z-0 hover:z-10 rounded-xl border p-5 flex flex-col h-full transition-transform duration-150 hover:-translate-y-1"
      style={{
        borderColor: featured ? accent : theme.projects.cardBorder,
        backgroundColor: theme.projects.cardBg,
        boxShadow: featured ? `0 0 0 1px ${accent}, 0 8px 28px ${withAlpha(accent, 0.13)}` : undefined,
      }}
    >
      {featured && (
        <span
          className="absolute -top-2.5 left-4 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
          style={{
            color: "#0a0a0a",
            backgroundColor: accent,
          }}
        >
          Destacado
        </span>
      )}

      <h4
        className="text-lg font-semibold tracking-tight mb-2"
        style={{ color: theme.projects.title }}
      >
        {plan.name}
      </h4>

      {/* Precio destacado */}
      <div className="mb-1">
        <p
          className="text-3xl font-extrabold tracking-tight leading-none tabular-nums"
          style={{ color: accent }}
        >
          {plan.price}
        </p>
        {plan.priceNote && (
          <p className="text-xs mt-1.5" style={{ color: theme.projects.body }}>
            {plan.priceNote}
          </p>
        )}
      </div>

      <p
        className="text-sm mt-3 mb-4 leading-relaxed"
        style={{ color: theme.projects.body }}
      >
        <strong style={{ color: theme.projects.title }}>{idealLabel}: </strong>
        {plan.ideal}
      </p>
      <ul className="space-y-2 text-sm flex-1">
        {plan.features?.map((f, i) => (
          <li key={i} className="flex gap-2">
            <Check
              aria-hidden="true"
              className="size-4 mt-0.5 shrink-0"
              style={{ color: accent }}
            />
            <span style={{ color: theme.projects.body }}>
              <strong style={{ color: theme.projects.title }}>{f.label}: </strong>
              {f.value}
            </span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => selectContactPlan(subject, plan.name)}
        className="mt-5 w-full min-h-11 rounded-lg border text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
        style={{
          borderColor: accent,
          backgroundColor: withAlpha(accent, 0.12),
          color: accent,
        }}
      >
        {ctaLabel}
      </button>
    </article>
  );
}

function ComboCard({
  combo,
  theme,
  subject,
  ctaLabel,
}: {
  combo: ServiceCombo;
  theme: Theme;
  /** Título de la sección de combos (asunto del formulario) */
  subject: string;
  ctaLabel: string;
}) {
  const accent = theme.sectionTitle.to;
  return (
    <article
      className="rounded-xl border p-5 flex flex-col h-full"
      style={{
        borderColor: theme.projects.cardBorder,
        backgroundColor: theme.projects.cardBg,
      }}
    >
      <span
        className="text-[10px] font-bold uppercase tracking-wider mb-2 inline-block w-fit px-2 py-0.5 rounded-full border"
        style={{ color: accent, borderColor: accent }}
      >
        {combo.level}
      </span>
      <h4
        className="font-semibold mb-2"
        style={{ color: theme.projects.title }}
      >
        {combo.name}
      </h4>
      <p className="text-xs mb-2" style={{ color: theme.projects.body }}>
        {combo.ideal}
      </p>
      <p className="text-xs mb-3 flex-1" style={{ color: theme.projects.body }}>
        {combo.includes}
      </p>
      <p
        className="text-xs mb-2 flex items-center gap-1.5"
        style={{ color: theme.projects.body }}
      >
        <Clock aria-hidden="true" className="size-3.5 shrink-0" />
        {combo.timeline}
      </p>
      <div className="pt-2 border-t" style={{ borderColor: theme.projects.cardBorder }}>
        <p
          className="text-2xl font-extrabold tracking-tight leading-none tabular-nums"
          style={{ color: accent }}
        >
          {combo.price}
        </p>
        <p
          className="block text-[11px] font-normal mt-1 mb-3"
          style={{ color: theme.projects.body }}
        >
          {combo.priceNote}
        </p>
        <button
          type="button"
          onClick={() => selectContactPlan(subject, combo.name)}
          className="w-full min-h-11 rounded-lg border text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          style={{
            borderColor: accent,
            backgroundColor: withAlpha(accent, 0.12),
            color: accent,
          }}
        >
          {ctaLabel}
        </button>
      </div>
    </article>
  );
}

function ServiceDetail({
  section,
  theme,
  idealLabel,
}: {
  section: ServiceSection;
  theme: Theme;
  idealLabel: string;
}) {
  const Icon = getIcon(section.icon);
  return (
    <div>
      <div className="flex items-start gap-3 mb-4">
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
            className="text-lg font-bold tracking-tight"
            style={{ color: theme.projects.title }}
          >
            {section.title}
          </h3>
          <p
            className="text-sm leading-relaxed mt-1"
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
          />
        ))}
      </div>

      {section.etlTitle && (
        <div
          className="mt-5 pt-4 border-t"
          style={{ borderColor: theme.projects.cardBorder }}
        >
          <h4
            className="font-semibold mb-2 text-sm"
            style={{ color: theme.projects.title }}
          >
            {section.etlTitle}
          </h4>
          <p className="text-sm mb-2" style={{ color: theme.projects.body }}>
            {section.etlIntro}
          </p>
          <ul
            className="space-y-1.5 text-sm"
            style={{ color: theme.projects.body }}
          >
            {section.etlSteps?.map((s, i) => (
              <li key={i}>
                <strong style={{ color: theme.projects.title }}>
                  {s.plan}:{" "}
                </strong>
                {s.text}
              </li>
            ))}
          </ul>
        </div>
      )}

      {section.customTitle && section.custom && (
        <div
          className="mt-5 pt-4 border-t"
          style={{ borderColor: theme.projects.cardBorder }}
        >
          <h4
            className="font-semibold mb-2 text-sm"
            style={{ color: theme.projects.title }}
          >
            {section.customTitle}
          </h4>
          <ul
            className="space-y-1.5 text-sm mb-2"
            style={{ color: theme.projects.body }}
          >
            {section.custom.points?.map((p, i) => (
              <li key={i}>• {p}</li>
            ))}
          </ul>
          <p className="text-sm" style={{ color: theme.projects.body }}>
            {section.custom.time}
          </p>
          <p
            className="text-sm font-semibold"
            style={{ color: theme.sectionTitle.to }}
          >
            {section.custom.price}
          </p>
        </div>
      )}

      {section.extras && (
        <div
          className="mt-5 pt-4 border-t"
          style={{ borderColor: theme.projects.cardBorder }}
        >
          <h4
            className="font-semibold mb-3 text-sm"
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
                    className="text-xs font-bold tabular-nums"
                    style={{ color: theme.projects.title }}
                  >
                    {ex.price}
                  </span>
                </div>
                <p className="text-xs" style={{ color: theme.projects.body }}>
                  {ex.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function InfoGroups({ s, theme }: { s: ServicesContent; theme: Theme }) {
  const accent = theme.sectionTitle.to;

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
            <ul
              className="space-y-2 text-sm"
              style={{ color: theme.projects.body }}
            >
              {s.notIncluded.items?.map((item, i) => (
                <li key={i}>• {item}</li>
              ))}
            </ul>
          </div>
        );
      case "process":
        return (
          <div>
            <InfoHeading icon={Target} iconColor={accent} theme={theme}>
              {s.process.title}
            </InfoHeading>
            <ul className="space-y-3">
              {s.process.steps?.map((step) => (
                <li key={step.n || step.title} className="flex gap-3">
                  <span
                    className="mt-1.5 size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: accent }}
                    aria-hidden="true"
                  />
                  <div>
                    <p
                      className="text-sm font-semibold"
                      style={{ color: theme.projects.title }}
                    >
                      {step.title}
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: theme.projects.body }}
                    >
                      {step.text}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        );
      case "conditions":
        return (
          <div>
            <InfoHeading icon={ScrollText} iconColor={accent} theme={theme}>
              {s.conditions.title}
            </InfoHeading>
            <ul
              className="space-y-2 text-sm mb-4"
              style={{ color: theme.projects.body }}
            >
              {s.conditions.general?.map((g, i) => (
                <li key={i}>• {g}</li>
              ))}
            </ul>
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
      items={SERVICE_INFO_GROUPS}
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

export const DigitalServices = () => {
  const { content, theme } = useContent();
  const s = content.services;
  const sections = s?.sections || [];
  const [activeId, setActiveId] = useState(sections[0]?.id || "consultoria");

  if (!s) return null;

  const tabs = [
    ...sections.map((sec) => ({
      id: sec.id,
      title: sec.title,
      icon: sec.icon,
    })),
    {
      id: "combos",
      title: s.combos?.tabTitle,
      icon: s.combos?.tabIcon,
    },
  ];

  const active = sections.find((x) => x.id === activeId);
  const isCombos = activeId === "combos";
  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0]!;
  const ActiveTabIcon = getIcon(activeTab.icon);

  return (
    <section id="services" className="py-24">
      <RevealOnScroll>
        <div className={CONTAINER}>
          <SectionTitle iconName={s.titleIcon} theme={theme}>
            {s.title}
          </SectionTitle>

          {/* Intro simple */}
          <div className="text-center mb-8 max-w-3xl mx-auto">
            <p
              className="text-sm leading-relaxed"
              style={{ color: theme.projects.body }}
            >
              {s.intro.paragraph}
            </p>
          </div>

          {/* Tabs de servicio */}
          <div
            role="tablist"
            aria-label="Servicios digitales"
            onKeyDown={(e) => handleTablistKeyDown(e, setActiveId)}
            className="flex flex-wrap gap-2 justify-center mb-6"
          >
            {tabs.map((tab) => {
              const Icon = getIcon(tab.icon);
              const isActive = tab.id === activeId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`services-tab-${tab.id}`}
                  data-tab={tab.id}
                  aria-selected={isActive}
                  aria-controls="services-tabpanel"
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveId(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-sm font-medium min-h-11 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                    isActive ? "" : "[color:var(--tab-c)] hover:[color:var(--tab-ch)]"
                  }`}
                  style={{
                    "--tab-c": theme.projects.body,
                    "--tab-ch": theme.projects.title,
                    borderColor: isActive
                      ? theme.sectionTitle.to
                      : theme.projects.cardBorder,
                    backgroundColor: isActive
                      ? withAlpha(theme.sectionTitle.to, 0.15)
                      : theme.projects.cardBg,
                    color: isActive ? theme.sectionTitle.to : undefined,
                  }}
                >
                  {Icon ? (
                    <Icon aria-hidden="true" className="size-4" />
                  ) : null}
                  {tab.title}
                </button>
              );
            })}
          </div>

          {/* Contenido del tab activo */}
          <div
            role="tabpanel"
            id="services-tabpanel"
            aria-labelledby={`services-tab-${activeId}`}
            tabIndex={0}
            className="rounded-xl border p-6 mb-8"
            style={{
              borderColor: theme.projects.cardBorder,
              backgroundColor: theme.projects.cardBg,
            }}
          >
            {isCombos ? (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  {ActiveTabIcon ? (
                    <ActiveTabIcon
                      aria-hidden="true"
                      className="size-5"
                      style={{ color: theme.sectionTitle.to }}
                    />
                  ) : (
                    <Rocket
                      aria-hidden="true"
                      className="size-5"
                      style={{ color: theme.sectionTitle.to }}
                    />
                  )}
                  <h3
                    className="text-lg font-bold"
                    style={{ color: theme.projects.title }}
                  >
                    {s.combos.title}
                  </h3>
                </div>
                <p
                  className="text-sm mb-5"
                  style={{ color: theme.projects.body }}
                >
                  {s.combos.description}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {s.combos.items?.map((c) => (
                    <ComboCard
                      key={c.id}
                      combo={c}
                      theme={theme}
                      subject={s.combos.title}
                      ctaLabel="Cotizar paquete"
                    />
                  ))}
                </div>
              </div>
            ) : active ? (
              <ServiceDetail section={active} theme={theme} idealLabel={s.labels?.ideal} />
            ) : null}
          </div>

          {/* Info final en lista maestro–detalle */}
          <InfoGroups s={s} theme={theme} />
        </div>
      </RevealOnScroll>
    </section>
  );
};
