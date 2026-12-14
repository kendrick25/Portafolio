// Tab Acerca: grupos fijos; ítems de educación/experiencia anidados en su grupo
import { Briefcase, GraduationCap, User } from "lucide-react";
import { MasterDetailList } from "../../shared/presentation/ui/MasterDetailList";
import { ArrayChips, Field, IconPicker, TextArea, TechChips } from "./fields";
import { ImageManager } from "./ImageManager";

const GROUPS = [
  { id: "cabecera", label: "Cabecera" },
  { id: "skills", label: "Skills" },
  { id: "educacion", label: "Educación" },
  { id: "experiencia", label: "Experiencia" },
  { id: "imagenes", label: "Imágenes" },
];

function EduItemsList({ content, set }) {
  const items = content.about.education.items || [];

  return (
    <MasterDetailList
      title="Ítems educación"
      icon={GraduationCap}
      items={items}
      onChange={(v) => set(["about", "education", "items"], v)}
      getItemId={(item, index) =>
        item?.id ?? `${item.strong || "item"}-${index}`
      }
      getItemLabel={(item) => item?.strong || "Sin título"}
      createLabel="Añadir"
      createPlaceholder="Título del ítem…"
      emptyMessage="Sin ítems de educación. Crea el primero arriba."
      onCreate={(label) => {
        const created = {
          id: `edu-${Date.now()}`,
          strong: label,
          detail: "",
        };
        set(["about", "education", "items"], [...items, created]);
        return created;
      }}
      renderItem={(item, _, patch) => (
        <div className="grid gap-3">
          <Field
            label="Fuerte"
            value={item.strong}
            onChange={(v) => patch({ ...item, strong: v })}
          />
          <Field
            label="Detalle"
            value={item.detail}
            onChange={(v) => patch({ ...item, detail: v })}
          />
        </div>
      )}
    />
  );
}

function ExpItemsList({ content, set }) {
  const items = content.about.experience.items || [];

  return (
    <MasterDetailList
      title="Ítems experiencia"
      icon={Briefcase}
      items={items}
      onChange={(v) => set(["about", "experience", "items"], v)}
      getItemId={(item, index) =>
        item?.id ?? `${item.heading || "item"}-${index}`
      }
      getItemLabel={(item) => item?.heading || "Sin título"}
      createLabel="Añadir"
      createPlaceholder="Encabezado del puesto…"
      emptyMessage="Sin ítems de experiencia. Crea el primero arriba."
      onCreate={(label) => {
        const created = {
          id: `exp-${Date.now()}`,
          heading: label,
          description: "",
        };
        set(["about", "experience", "items"], [...items, created]);
        return created;
      }}
      renderItem={(item, _, patch) => (
        <div className="grid gap-3">
          <Field
            label="Encabezado"
            value={item.heading}
            onChange={(v) => patch({ ...item, heading: v })}
          />
          <TextArea
            label="Descripción"
            rows={3}
            value={item.description}
            onChange={(v) => patch({ ...item, description: v })}
          />
        </div>
      )}
    />
  );
}

function GroupFields({ id, content, set }) {
  const about = content.about;

  switch (id) {
    case "cabecera":
      return (
        <div className="grid gap-3">
          <Field
            label="Título"
            value={about.title}
            onChange={(v) => set(["about", "title"], v)}
          />
          <IconPicker
            label="Icono de título"
            value={about.titleIcon}
            onChange={(v) => set(["about", "titleIcon"], v)}
          />
          <TextArea
            label="Párrafo"
            rows={4}
            value={about.paragraph}
            onChange={(v) => set(["about", "paragraph"], v)}
          />
        </div>
      );
    case "skills":
      return (
        <div className="grid gap-3">
          <Field
            label="Frontend label"
            value={about.skills.frontend.label}
            onChange={(v) => set(["about", "skills", "frontend", "label"], v)}
          />
          <TechChips
            label="Frontend"
            value={about.skills.frontend.items}
            onChange={(v) => set(["about", "skills", "frontend", "items"], v)}
          />
          <Field
            label="Backend label"
            value={about.skills.backend.label}
            onChange={(v) => set(["about", "skills", "backend", "label"], v)}
          />
          <TechChips
            label="Backend"
            value={about.skills.backend.items}
            onChange={(v) => set(["about", "skills", "backend", "items"], v)}
          />
        </div>
      );
    case "educacion":
      return (
        <div className="space-y-6">
          <div className="grid gap-3">
            <Field
              label="Título"
              value={about.education.title}
              onChange={(v) => set(["about", "education", "title"], v)}
            />
            <IconPicker
              label="Icono"
              value={about.education.icon}
              onChange={(v) => set(["about", "education", "icon"], v)}
            />
          </div>
          <EduItemsList content={content} set={set} />
        </div>
      );
    case "experiencia":
      return (
        <div className="space-y-6">
          <div className="grid gap-3">
            <Field
              label="Título"
              value={about.experience.title}
              onChange={(v) => set(["about", "experience", "title"], v)}
            />
            <IconPicker
              label="Icono"
              value={about.experience.icon}
              onChange={(v) => set(["about", "experience", "icon"], v)}
            />
          </div>
          <ExpItemsList content={content} set={set} />
        </div>
      );
    case "imagenes":
      return (
        <ImageManager
          label="Galería About"
          folder="projects"
          images={about.images || []}
          onChange={(v) => set(["about", "images"], v)}
        />
      );
    default:
      return null;
  }
}

export function AboutPanel({ content, set }) {
  return (
    <MasterDetailList
      title="Acerca"
      icon={User}
      items={GROUPS}
      onChange={() => {}}
      selectOnly
      getItemId={(item) => item.id}
      getItemLabel={(item) => item.label}
      emptyMessage="Sin grupos en Acerca."
      renderItem={(group) => (
        <div>
          <h4 className="text-sm font-semibold text-cyan-200 mb-3 tracking-tight">
            {group.label}
          </h4>
          <GroupFields id={group.id} content={content} set={set} />
        </div>
      )}
    />
  );
}
