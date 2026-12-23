import { Layers } from "lucide-react";
import {
  RESUME_LAYOUTS,
  type Resume,
  type ResumeEntry,
  type ResumeLayout,
  type ResumeSection,
} from "../../domain/resume";
import { CONTACT_KINDS, contactHref, type ContactKind } from "../../domain/resumeContacts";
import { MasterDetailList } from "../../../shared/presentation/ui/MasterDetailList";
import { AdminSection } from "../molecules/AdminSection";
import { CheckField } from "../molecules/CheckField";
import { Field } from "../molecules/Field";
import { SelectField } from "../molecules/SelectField";
import { TextArea } from "../molecules/TextArea";
import { ListEditor } from "./ListEditor";
import { newId } from "../../../shared/application/id";
import { toLines } from "../../../shared/application/text";
import type { Patch } from "../resumeUi";
import { ResumePhotoField } from "./ResumePhotoField";

function EntryFields({ item, layout, patch }: { item: ResumeEntry; layout: ResumeLayout; patch: (next: ResumeEntry) => void }) {
  const field = (key: "title" | "place" | "date" | "link", label: string, placeholder?: string) => (
    <Field label={label} value={item[key]} placeholder={placeholder} onChange={(v) => patch({ ...item, [key]: v })} />
  );
  if (layout === "table") {
    return (
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_2fr]">
        {field("title", "Etiqueta")}
        <Field label="Valor" value={item.text} onChange={(text) => patch({ ...item, text })} />
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {field("title", "Título")}
        {field("place", "Empresa o institución")}
        {field("date", "Fecha (vacía = no sale)", "Marzo – julio de 2025")}
        {field("link", "Enlace del título (opcional)", "https://…")}
      </div>
      {layout === "detail" ? (
        <>
          <TextArea label="Descripción" value={item.text} rows={2} onChange={(text) => patch({ ...item, text })} />
          <TextArea
            label="Puntos (uno por línea)"
            value={(item.points ?? []).join("\n")}
            rows={4}
            onChange={(v) => patch({ ...item, points: toLines(v) })}
          />
        </>
      ) : null}
    </div>
  );
}

function SectionFields({ section, patch }: { section: ResumeSection; patch: (next: ResumeSection) => void }) {
  return (
    <div className="grid grid-cols-1 gap-4">
      <CheckField
        label="Incluir en el currículum"
        checked={!section.hidden}
        onChange={(shown) => patch({ ...section, hidden: !shown })}
      />
      <Field label="Título" value={section.title} onChange={(title) => patch({ ...section, title })} />
      <SelectField
        label="Diseño"
        value={section.layout}
        onChange={(v) => patch({ ...section, layout: v as ResumeLayout })}
        options={[...RESUME_LAYOUTS]}
      />
      {section.layout === "text" ? (
        <TextArea label="Texto" value={section.text} rows={7} onChange={(text) => patch({ ...section, text })} />
      ) : (
        <ListEditor
          label="Elementos"
          items={section.items}
          onChange={(items) => patch({ ...section, items })}
          createItem={(): ResumeEntry => ({ id: newId("e"), title: "" })}
          itemLabel={(item, i) => item.title || `Elemento ${i + 1}`}
          renderItem={(item, _, patchItem) => <EntryFields item={item} layout={section.layout} patch={patchItem} />}
        />
      )}
    </div>
  );
}

export function ResumeEditor({ resume, patch }: { resume: Resume; patch: Patch }) {
  return (
    <>
      <AdminSection title="Datos personales">
        <ResumePhotoField resume={resume} patch={patch} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nombre" value={resume.name} onChange={(name) => patch({ name })} />
          <Field label="Cargo o profesión" value={resume.role} onChange={(role) => patch({ role })} />
        </div>
        <ListEditor
          label="Contacto"
          items={resume.contacts}
          onChange={(contacts) => patch({ contacts })}
          createItem={() => ({ text: "", href: "" })}
          itemLabel={(c, i) => c.text || `Dato ${i + 1}`}
          renderItem={(contact, _, patchContact) => (
            <div className="grid gap-2 sm:grid-cols-[2fr_1fr]">
              <Field label="Texto" value={contact.text} onChange={(text) => patchContact({ ...contact, text })} />
              <SelectField
                label="Icono"
                value={contact.kind ?? "auto"}
                onChange={(kind) => patchContact({ ...contact, kind: kind as ContactKind })}
                options={CONTACT_KINDS}
              />
              <div className="sm:col-span-2">
                <Field
                  label="Enlace (vacío = automático)"
                  value={contact.href}
                  placeholder={contactHref({ ...contact, href: "" }) || "https://… o mailto:…"}
                  onChange={(href) => patchContact({ ...contact, href })}
                />
              </div>
            </div>
          )}
        />
        <p className="text-xs text-gray-400">
          El PDF elegido para la web lo puede descargar cualquiera: evita poner la cédula o la dirección exacta.
        </p>
      </AdminSection>
      <MasterDetailList
        title="Secciones del currículum"
        memoryKey="admin-resume"
        icon={Layers}
        items={resume.sections}
        onChange={(sections) => patch({ sections })}
        getItemLabel={(s) => `${s.title || "Sin título"}${s.hidden ? " (oculta)" : ""}`}
        createLabel="Añadir"
        createPlaceholder="Nombre de la sección…"
        emptyMessage="Sin secciones. Crea la primera aquí."
        onCreate={(title) => {
          const created: ResumeSection = { id: newId("s"), title, layout: "detail", items: [] };
          patch({ sections: [...resume.sections, created] });
          return created;
        }}
        renderItem={(section, _, patchSection) => <SectionFields section={section} patch={patchSection} />}
      />
      <p className="text-xs text-gray-400">
        Las direcciones que empiecen por https:// dentro de un texto salen como enlaces.
      </p>
    </>
  );
}
