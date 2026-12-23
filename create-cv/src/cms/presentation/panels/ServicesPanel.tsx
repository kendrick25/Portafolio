// Tab Servicios: catálogo de planes + lista aparte de Información
import { Rocket } from "lucide-react";
import { MasterDetailList, type ListHeader, type ListVisibility } from "../../../shared/presentation/ui/MasterDetailList";
import type { ContentPath, PanelProps, SetPath } from "../contentProps";
import { Field } from "../molecules/Field";
import { TextArea } from "../molecules/TextArea";
import { IconField } from "../organisms/IconField";
import type { ServicePlan, ServiceSection } from "../../domain/types";
import { isBlockHidden, withItemHidden, type BlockId } from "../../domain/visibility";
import { blockVisibility, itemVisibility, setBlockHidden } from "../visibility";
import { CheckField } from "../molecules/CheckField";
import { HideableBlock } from "../molecules/HideableBlock";
import { EyeButton } from "../../../shared/presentation/ui/EyeButton";
import { ServicesInfoPanel } from "./ServicesInfoPanel";

interface Group {
  id: string;
  label: string;
  block?: BlockId;
}

const GROUPS: Group[] = [
  { id: "cabecera", label: "Cabecera" },
  { id: "intro", label: "Introducción", block: "services.intro.paragraph" },
  { id: "consultoria", label: "Consultoría" },
  { id: "bi", label: "Análisis de datos (BI)" },
  { id: "web", label: "Desarrollo web" },
  { id: "plataformas", label: "Plataformas" },
  { id: "combos", label: "Combos 360°", block: "services.combos" },
  { id: "contact", label: "Contacto comercial", block: "contact.aside" },
];

/** Bloques de un servicio que solo se editan en el JSON: aquí se muestran u ocultan */
const EXTRA_BLOCKS = [
  { part: "etl", titleKey: "etlTitle" },
  { part: "custom", titleKey: "customTitle" },
  { part: "extras", titleKey: "extrasTitle" },
] as const;

/** Cada servicio lleva la marca en su sección; el resto de grupos, en su bloque */
function groupVisibility({ content, set }: PanelProps): ListVisibility<Group> {
  const { sections } = content.services;
  const blocks = blockVisibility<Group>(content, set, (group) => group.block);
  const services = itemVisibility(sections, (next) => set(["services", "sections"], next));
  const sectionOf = (group: Group) => sections.find(({ id }) => id === group.id);
  return {
    canHide: (group) => Boolean(group.block || sectionOf(group)),
    isHidden: (group) => {
      const section = sectionOf(group);
      return section ? services.isHidden(section) : blocks.isHidden(group);
    },
    setHidden: (group, hidden) => {
      const section = sectionOf(group);
      if (section) services.setHidden(section, hidden);
      else blocks.setHidden(group, hidden);
    },
  };
}

/** `set` escribe en el contenido; `path` = ruta de la sección (…/sections/N) */
function PlansEditor({ section, set, path }: { section: ServiceSection; set: SetPath; path: ContentPath }) {
  const plans = section.plans || [];

  const updatePlan = (i: number, patch: Partial<ServicePlan>) => {
    const next = plans.map((p, idx) =>
      idx === i ? { ...p, ...patch } : p
    );
    set([...path, "plans"], next);
  };

  /** Solo un plan destacado por sección */
  const toggleFeatured = (i: number) => {
    const target = plans[i];
    if (!target) return;
    const makeFeatured = !target.featured;
    const next = plans.map((p, idx) => ({
      ...p,
      featured: makeFeatured && idx === i ? true : false,
    }));
    set([...path, "plans"], next);
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500">
        {plans.length} plan(es). Edita nombre, precio e ideal; features en el
        JSON del contenido para cambios profundos.
      </p>
      {plans.map((plan, i) => (
        <div
          key={plan.id || i}
          className={`rounded-lg border p-3 space-y-2 bg-black/20 ${
            plan.featured
              ? "border-cyan-400/60 bg-cyan-500/5"
              : "border-white/10"
          } ${plan.hidden ? "opacity-60" : ""}`}
        >
          <div className="flex items-center justify-between gap-2">
            <CheckField label="Plan destacado" checked={plan.featured} onChange={() => toggleFeatured(i)} />
            <EyeButton
              name={`el plan ${plan.name}`}
              hidden={Boolean(plan.hidden)}
              onToggle={(hidden) =>
                set([...path, "plans"], plans.map((p, idx) => (idx === i ? withItemHidden(p, hidden) : p)))
              }
            />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <Field
              label="Nombre"
              value={plan.name}
              onChange={(v) => updatePlan(i, { name: v })}
            />
            <Field
              label="Precio"
              value={plan.price}
              onChange={(v) => updatePlan(i, { price: v })}
            />
          </div>
          <Field
            label="Nota de precio"
            value={plan.priceNote || ""}
            onChange={(v) => updatePlan(i, { priceNote: v })}
          />
          <TextArea
            label="Ideal para"
            rows={2}
            value={plan.ideal || ""}
            onChange={(v) => updatePlan(i, { ideal: v })}
          />
        </div>
      ))}
    </div>
  );
}

function SectionFields({ id, content, set }: PanelProps & { id: string }) {
  const s = content.services;
  const sections = s.sections || [];
  const section = sections.find((x) => x.id === id);

  switch (id) {
    case "cabecera":
      return (
        <div className="grid gap-3">
          <IconField
            label="Título"
            value={s.title}
            onChange={(v) => set(["services", "title"], v)}
            icon={s.titleIcon || ""}
            onIconChange={(v) => set(["services", "titleIcon"], v)}
          />
          <Field
            label="Etiqueta «Ideal» de los planes"
            value={s.labels?.ideal || ""}
            onChange={(v) => set(["services", "labels", "ideal"], v)}
          />
          <Field
            label="Título de la lista de información"
            value={s.labels?.info || ""}
            onChange={(v) => set(["services", "labels", "info"], v)}
          />
          <Field
            label="Mensaje si no hay información"
            value={s.labels?.infoEmpty || ""}
            onChange={(v) => set(["services", "labels", "infoEmpty"], v)}
          />
          <HideableBlock id="services.labels.priceNotice" name="la aclaración de precios" content={content} set={set}>
            <TextArea
              label="Aclaración de precios en cada plan (vacía = no se muestra)"
              rows={2}
              value={s.labels?.priceNotice || ""}
              onChange={(v) => set(["services", "labels", "priceNotice"], v)}
            />
          </HideableBlock>
        </div>
      );
    case "intro":
      return (
        <div className="grid gap-3">
          <Field
            label="Heading"
            value={s.intro?.heading || ""}
            onChange={(v) => set(["services", "intro", "heading"], v)}
          />
          <TextArea
            label="Párrafo"
            rows={3}
            value={s.intro?.paragraph || ""}
            onChange={(v) => set(["services", "intro", "paragraph"], v)}
          />
        </div>
      );
    case "combos":
      return (
        <div className="space-y-3">
          <IconField
            label="Texto de la pestaña"
            value={s.combos?.tabTitle || ""}
            onChange={(v) => set(["services", "combos", "tabTitle"], v)}
            icon={s.combos?.tabIcon || ""}
            onIconChange={(v) => set(["services", "combos", "tabIcon"], v)}
          />
          <Field
            label="Título"
            value={s.combos?.title || ""}
            onChange={(v) => set(["services", "combos", "title"], v)}
          />
          <TextArea
            label="Descripción"
            rows={2}
            value={s.combos?.description || ""}
            onChange={(v) => set(["services", "combos", "description"], v)}
          />
          {(s.combos?.items || []).map((c, i) => (
            <div
              key={c.id || i}
              className={`rounded border border-white/10 p-3 space-y-2 bg-black/20 ${c.hidden ? "opacity-60" : ""}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="min-w-0 truncate text-xs text-gray-400">{c.level}</span>
                <EyeButton
                  name={`el combo ${c.name}`}
                  hidden={Boolean(c.hidden)}
                  onToggle={(hidden) =>
                    set(
                      ["services", "combos", "items"],
                      s.combos.items.map((x, idx) => (idx === i ? withItemHidden(x, hidden) : x))
                    )
                  }
                />
              </div>
              <Field
                label="Nombre"
                value={c.name}
                onChange={(v) => {
                  const items = s.combos.items.map((x, idx) =>
                    idx === i ? { ...x, name: v } : x
                  );
                  set(["services", "combos", "items"], items);
                }}
              />
              <Field
                label="Precio"
                value={c.price}
                onChange={(v) => {
                  const items = s.combos.items.map((x, idx) =>
                    idx === i ? { ...x, price: v } : x
                  );
                  set(["services", "combos", "items"], items);
                }}
              />
            </div>
          ))}
        </div>
      );
    case "contact":
      return (
        <div className="grid gap-3">
          <HideableBlock id="services.contact.email" name="el correo" content={content} set={set}>
            <Field
              label="Correo"
              value={s.contact?.email || ""}
              onChange={(v) => set(["services", "contact", "email"], v)}
            />
          </HideableBlock>
          <HideableBlock id="services.contact.phone" name="el teléfono" content={content} set={set}>
            <Field
              label="Teléfono / WhatsApp"
              value={s.contact?.phone || ""}
              onChange={(v) => set(["services", "contact", "phone"], v)}
            />
          </HideableBlock>
          <HideableBlock id="services.contact.validity" name="la vigencia" content={content} set={set}>
            <Field
              label="Vigencia"
              value={s.contact?.validity || ""}
              onChange={(v) => set(["services", "contact", "validity"], v)}
            />
          </HideableBlock>
        </div>
      );
    default: {
      if (!section) return null;
      const idx = sections.findIndex((x) => x.id === id);
      const path = ["services", "sections", idx];
      return (
        <div className="space-y-3">
          <TextArea
            label="Descripción"
            rows={3}
            value={section.description || ""}
            onChange={(v) => set([...path, "description"], v)}
          />
          <PlansEditor section={section} set={set} path={path} />
          {EXTRA_BLOCKS.filter(({ titleKey }) => section[titleKey]).map(({ part, titleKey }) => {
            const block: BlockId = `services.${section.id}.${part}`;
            return (
              <CheckField
                key={part}
                label={`Mostrar «${section[titleKey]}»`}
                checked={!isBlockHidden(content, block)}
                onChange={(shown) => setBlockHidden(content, set, block, !shown)}
              />
            );
          })}
        </div>
      );
    }
  }
}

export function ServicesPanel({ content, set, header }: PanelProps & { header?: ListHeader }) {
  return (
    <>
      <MasterDetailList
        title="Servicios"
        memoryKey="admin-services"
        header={header}
        icon={Rocket}
        items={GROUPS}
        onChange={() => {}}
        selectOnly
        visibility={groupVisibility({ content, set })}
        getItemId={(item) => item.id}
        getItemLabel={(item) => item.label}
        emptyMessage="Sin grupos de servicios."
        renderItem={(group) => <SectionFields id={group.id} content={content} set={set} />}
      />
      <ServicesInfoPanel content={content} set={set} />
    </>
  );
}
