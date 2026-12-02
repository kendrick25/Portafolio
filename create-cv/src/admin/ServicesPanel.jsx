// Tab Servicios: grupos fijos en MasterDetailList (catálogo de planes)
import { Rocket } from "lucide-react";
import { MasterDetailList } from "./MasterDetailList";
import { Field, TextArea } from "./fields";

const GROUPS = [
  { id: "cabecera", label: "Cabecera" },
  { id: "intro", label: "Introducción" },
  { id: "consultoria", label: "Consultoría" },
  { id: "bi", label: "Análisis de datos (BI)" },
  { id: "web", label: "Desarrollo web" },
  { id: "plataformas", label: "Plataformas" },
  { id: "combos", label: "Combos 360°" },
  { id: "notIncluded", label: "No incluido" },
  { id: "process", label: "Proceso" },
  { id: "conditions", label: "Condiciones" },
  { id: "contact", label: "Contacto comercial" },
];

function PlansEditor({ section, set, path }) {
  const plans = section.plans || [];

  const updatePlan = (i, patch) => {
    const next = plans.map((p, idx) =>
      idx === i ? { ...p, ...patch } : p
    );
    set([...path, "plans"], next);
  };

  /** Solo un plan destacado por sección */
  const toggleFeatured = (i) => {
    const target = plans[i];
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

function SectionFields({ id, content, set }) {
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
    case "notIncluded":
      return (
        <div className="grid gap-3">
          <Field
            label="Título"
            value={s.notIncluded?.title || ""}
            onChange={(v) => set(["services", "notIncluded", "title"], v)}
          />
          <TextArea
            label="Descripción"
            rows={2}
            value={s.notIncluded?.description || ""}
            onChange={(v) => set(["services", "notIncluded", "description"], v)}
          />
        </div>
      );
    case "process":
      return (
        <div className="grid gap-3">
          <Field
            label="Título"
            value={s.process?.title || ""}
            onChange={(v) => set(["services", "process", "title"], v)}
          />
          {(s.process?.steps || []).map((step, i) => (
            <div key={step.n || i} className="rounded border border-white/10 p-2 bg-black/20 space-y-2">
              <Field
                label={`Paso ${i + 1} · título`}
                value={step.title}
                onChange={(v) => {
                  const steps = s.process.steps.map((x, idx) =>
                    idx === i ? { ...x, title: v } : x
                  );
                  set(["services", "process", "steps"], steps);
                }}
              />
              <Field
                label="Texto"
                value={step.text}
                onChange={(v) => {
                  const steps = s.process.steps.map((x, idx) =>
                    idx === i ? { ...x, text: v } : x
                  );
                  set(["services", "process", "steps"], steps);
                }}
              />
            </div>
          ))}
        </div>
      );
    case "conditions":
      return (
        <div className="grid gap-3">
          <Field
            label="Título"
            value={s.conditions?.title || ""}
            onChange={(v) => set(["services", "conditions", "title"], v)}
          />
          <p className="text-xs text-gray-500">
            Condiciones generales y por servicio: editar en el JSON del
            contenido (`services.conditions`) para listas largas.
          </p>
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
          <PlansEditor
            section={section}
            set={(plans) => set([...path, "plans"], plans)}
            path={path}
          />
        </div>
      );
    }
  }
}

export function ServicesPanel({ content, set }) {
  return (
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
  );
}
