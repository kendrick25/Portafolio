// Tab Servicios: catálogo de planes + lista aparte de Información
import { Rocket } from "lucide-react";
import { MasterDetailList } from "../../shared/presentation/ui/MasterDetailList";
import { Field, TextArea, type ContentPath, type PanelProps, type SetPath } from "./fields";
import type { ServicePlan, ServiceSection } from "../domain/types";
import { ServicesInfoPanel } from "./ServicesInfoPanel";

const GROUPS = [
  { id: "cabecera", label: "Cabecera" },
  { id: "intro", label: "Introducción" },
  { id: "consultoria", label: "Consultoría" },
  { id: "bi", label: "Análisis de datos (BI)" },
  { id: "web", label: "Desarrollo web" },
  { id: "plataformas", label: "Plataformas" },
  { id: "combos", label: "Combos 360°" },
  { id: "contact", label: "Contacto comercial" },
];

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
          }`}
        >
          <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(plan.featured)}
              onChange={() => toggleFeatured(i)}
              className="size-3.5 accent-cyan-400"
            />
            Plan destacado
          </label>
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
          <Field
            label="Título"
            value={s.title}
            onChange={(v) => set(["services", "title"], v)}
          />
          <Field
            label="Icono (nombre Lucide)"
            value={s.titleIcon || ""}
            onChange={(v) => set(["services", "titleIcon"], v)}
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
          <Field
            label="Texto de la pestaña"
            value={s.combos?.tabTitle || ""}
            onChange={(v) => set(["services", "combos", "tabTitle"], v)}
          />
          <Field
            label="Icono de la pestaña (nombre Lucide)"
            value={s.combos?.tabIcon || ""}
            onChange={(v) => set(["services", "combos", "tabIcon"], v)}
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
            <div key={c.id || i} className="rounded border border-white/10 p-3 space-y-2 bg-black/20">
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
          <Field
            label="Correo"
            value={s.contact?.email || ""}
            onChange={(v) => set(["services", "contact", "email"], v)}
          />
          <Field
            label="Teléfono / WhatsApp"
            value={s.contact?.phone || ""}
            onChange={(v) => set(["services", "contact", "phone"], v)}
          />
          <Field
            label="Vigencia"
            value={s.contact?.validity || ""}
            onChange={(v) => set(["services", "contact", "validity"], v)}
          />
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
        </div>
      );
    }
  }
}

export function ServicesPanel({ content, set }: PanelProps) {
  return (
    <>
      <MasterDetailList
        title="Servicios"
        icon={Rocket}
        items={GROUPS}
        onChange={() => {}}
        selectOnly
        getItemId={(item) => item.id}
        getItemLabel={(item) => item.label}
        emptyMessage="Sin grupos de servicios."
        renderItem={(group) => (
          <div>
            <h4 className="text-sm font-semibold text-cyan-200 mb-3 tracking-tight">
              {group.label}
            </h4>
            <SectionFields id={group.id} content={content} set={set} />
          </div>
        )}
      />
      <ServicesInfoPanel content={content} set={set} />
    </>
  );
}
