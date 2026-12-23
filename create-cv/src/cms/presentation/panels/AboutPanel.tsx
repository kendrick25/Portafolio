// Tab Acerca: grupos fijos; ítems de educación/experiencia anidados en su grupo
import { Briefcase, GraduationCap, User } from "lucide-react";
import { MasterDetailList, type ListHeader } from "../../../shared/presentation/ui/MasterDetailList";
import type { BlockId } from "../../domain/visibility";
import { blockVisibility, itemVisibility } from "../visibility";
import { HideableBlock } from "../molecules/HideableBlock";
import type { PanelProps } from "../contentProps";
import { newId } from "../../../shared/application/id";
import { Field } from "../molecules/Field";
import { TextArea } from "../molecules/TextArea";
import { IconField } from "../organisms/IconField";
import { SkillGroupsEditor } from "../organisms/SkillGroupsEditor";
import { toSkillGroups } from "../../domain/skills";
import { ImageManager } from "../organisms/ImageManager";

interface Group {
  id: string;
  label: string;
  block?: BlockId;
}

const GROUPS: Group[] = [
  { id: "cabecera", label: "Cabecera" },
  { id: "skills", label: "Skills", block: "about.skills" },
  { id: "educacion", label: "Educación", block: "about.education" },
  { id: "experiencia", label: "Experiencia", block: "about.experience" },
  { id: "imagenes", label: "Imágenes", block: "about.images" },
];

function EduItemsList({ content, set }: PanelProps) {
  const items = content.about.education.items || [];

  return (
    <MasterDetailList
      title="Ítems educación"
      memoryKey="admin-education"
      icon={GraduationCap}
      items={items}
      onChange={(v) => set(["about", "education", "items"], v)}
      visibility={itemVisibility(items, (v) => set(["about", "education", "items"], v))}
      getItemId={(item, index) =>
        item?.id ?? `${item.strong || "item"}-${index}`
      }
      getItemLabel={(item) => item?.strong || "Sin título"}
      createLabel="Añadir"
      createPlaceholder="Título del ítem…"
      emptyMessage="Sin ítems de educación. Crea el primero arriba."
      onCreate={(label) => {
        const created = {
          id: newId("edu"),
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

function ExpItemsList({ content, set }: PanelProps) {
  const items = content.about.experience.items || [];

  return (
    <MasterDetailList
      title="Ítems experiencia"
      memoryKey="admin-experience"
      icon={Briefcase}
      items={items}
      onChange={(v) => set(["about", "experience", "items"], v)}
      visibility={itemVisibility(items, (v) => set(["about", "experience", "items"], v))}
      getItemId={(item, index) =>
        item?.id ?? `${item.heading || "item"}-${index}`
      }
      getItemLabel={(item) => item?.heading || "Sin título"}
      createLabel="Añadir"
      createPlaceholder="Encabezado del puesto…"
      emptyMessage="Sin ítems de experiencia. Crea el primero arriba."
      onCreate={(label) => {
        const created = {
          id: newId("exp"),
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

function GroupFields({ id, content, set }: PanelProps & { id: string }) {
  const about = content.about;

  switch (id) {
    case "cabecera":
      return (
        <div className="grid gap-3">
          <IconField
            label="Título"
            value={about.title}
            onChange={(v) => set(["about", "title"], v)}
            icon={about.titleIcon}
            onIconChange={(v) => set(["about", "titleIcon"], v)}
          />
          <HideableBlock id="about.paragraph" name="el párrafo" content={content} set={set}>
            <TextArea
              label="Párrafo"
              rows={4}
              value={about.paragraph}
              onChange={(v) => set(["about", "paragraph"], v)}
            />
          </HideableBlock>
        </div>
      );
    case "skills":
      return (
        <SkillGroupsEditor
          groups={toSkillGroups(about.skills)}
          onChange={(v) => set(["about", "skills"], v)}
        />
      );
    case "educacion":
      return (
        <div className="space-y-6">
          <div className="grid gap-3">
            <IconField
              label="Título"
              value={about.education.title}
              onChange={(v) => set(["about", "education", "title"], v)}
              icon={about.education.icon}
              onIconChange={(v) => set(["about", "education", "icon"], v)}
            />
          </div>
          <EduItemsList content={content} set={set} />
        </div>
      );
    case "experiencia":
      return (
        <div className="space-y-6">
          <div className="grid gap-3">
            <IconField
              label="Título"
              value={about.experience.title}
              onChange={(v) => set(["about", "experience", "title"], v)}
              icon={about.experience.icon}
              onIconChange={(v) => set(["about", "experience", "icon"], v)}
            />
          </div>
          <ExpItemsList content={content} set={set} />
        </div>
      );
    case "imagenes":
      return (
        <ImageManager
          label="Galería About"
          folder="about"
          images={about.images || []}
          onChange={(v) => set(["about", "images"], v)}
        />
      );
    default:
      return null;
  }
}

export function AboutPanel({ content, set, header }: PanelProps & { header?: ListHeader }) {
  return (
    <MasterDetailList
      title="Acerca"
      memoryKey="admin-about"
      header={header}
      icon={User}
      items={GROUPS}
      onChange={() => {}}
      selectOnly
      visibility={blockVisibility(content, set, (group: Group) => group.block)}
      getItemId={(item) => item.id}
      getItemLabel={(item) => item.label}
      emptyMessage="Sin grupos en Acerca."
      renderItem={(group) => <GroupFields id={group.id} content={content} set={set} />}
    />
  );
}
