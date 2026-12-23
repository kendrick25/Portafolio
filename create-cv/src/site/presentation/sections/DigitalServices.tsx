// Sección Servicios digitales: tabs por servicio + MasterDetailList final
import { useState } from "react";
import { Rocket } from "lucide-react";
import { RevealOnScroll } from "../../../shared/presentation/ui/RevealOnScroll";
import { SectionTitle } from "../../../shared/presentation/ui/SectionTitle";
import { getIcon } from "../../../shared/presentation/icons/IconRegistry";
import { useSiteContent } from "../../../cms/application";
import { withAlpha } from "../../../shared/application/theme/colorUtils";
import { handleTablistKeyDown } from "../../../shared/presentation/hooks/focus";
import { CONTAINER } from "../../../shared/presentation/ui/layout";
import { ComboCard } from "../molecules/services/ComboCard";
import { ServiceDetail } from "../organisms/ServiceDetail";
import { ServicesInfo } from "../organisms/ServicesInfo";

export const DigitalServices = () => {
  const { content, theme } = useSiteContent();
  const s = content.services;
  const sections = s?.sections || [];
  const [pickedId, setActiveId] = useState("");

  if (!s) return null;

  const tabs = [
    ...sections.map((sec) => ({
      id: sec.id,
      title: sec.title,
      icon: sec.icon,
    })),
    ...(s.combos?.items?.length ? [{ id: "combos", title: s.combos.tabTitle, icon: s.combos.tabIcon }] : []),
  ];

  // La elegida puede haberse ocultado en el panel: entonces, la primera
  const activeTab = tabs.find((t) => t.id === pickedId) ?? tabs[0];
  const activeId = activeTab?.id;
  const active = sections.find((x) => x.id === activeId);
  const isCombos = activeId === "combos";
  const ActiveTabIcon = getIcon(activeTab?.icon);

  return (
    <section id="services" className="py-24">
      <RevealOnScroll>
        <div className={CONTAINER}>
          <SectionTitle iconName={s.titleIcon} theme={theme} lead={s.intro.paragraph}>
            {s.title}
          </SectionTitle>

          {activeTab ? (
            <>
              {/* Tabs de servicio */}
              <div
                role="tablist"
                aria-label="Servicios digitales"
                onKeyDown={(e) => handleTablistKeyDown(e, setActiveId)}
                // En varias filas también en móvil: en una sola, casi todos quedaban fuera de la pantalla
                className="mb-8 flex flex-wrap gap-2 py-1"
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
                      className={`inline-flex max-w-full items-center gap-2 px-4 lg:px-3 rounded-full border text-left text-sm font-medium min-h-11 transition-colors ${
                        isActive ? "" : "[color:var(--tab-c)] hover:[color:var(--tab-ch)]"
                      }`}
                      style={{
                        "--tab-c": theme.projects.body,
                        "--tab-ch": theme.projects.title,
                        borderColor: isActive
                          ? theme.sectionTitle.to
                          : theme.projects.cardBorder,
                        backgroundColor: isActive
                          ? withAlpha(theme.sectionTitle.to, 0.1)
                          : theme.projects.cardBg,
                        color: isActive ? theme.projects.title : undefined,
                      }}
                    >
                      {Icon ? (
                        <Icon aria-hidden="true" className="size-4 shrink-0" />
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
                className="mb-14 rounded-xl"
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
                        className="text-xl font-semibold tracking-tight"
                        style={{ color: theme.projects.title }}
                      >
                        {s.combos.title}
                      </h3>
                    </div>
                    <p
                      className="max-w-[65ch] text-base leading-relaxed mb-6"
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
                          priceNotice={s.labels?.priceNotice}
                        />
                      ))}
                    </div>
                  </div>
                ) : active ? (
                  <ServiceDetail
                    section={active}
                    theme={theme}
                    idealLabel={s.labels?.ideal}
                    priceNotice={s.labels?.priceNotice}
                  />
                ) : null}
              </div>
            </>
          ) : null}

          {/* Info final en lista maestro–detalle */}
          <ServicesInfo s={s} theme={theme} />
        </div>
      </RevealOnScroll>
    </section>
  );
};
