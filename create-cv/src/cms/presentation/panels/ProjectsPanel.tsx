// Proyectos: cabecera de la sección y ficha de cada proyecto
import { FolderOpen } from "lucide-react";
import { MasterDetailList, type ListHeader } from "../../../shared/presentation/ui/MasterDetailList";
import { Field } from "../molecules/Field";
import { TextArea } from "../molecules/TextArea";
import { CheckField } from "../molecules/CheckField";
import { IconField } from "../organisms/IconField";
import { ListEditor } from "../organisms/ListEditor";
import { TechChips } from "../organisms/TechChips";
import { ImageManager } from "../organisms/ImageManager";
import { projectFolder } from "../../domain/libraryFolders";
import { toLines } from "../../../shared/application/text";
import { newId } from "../../../shared/application/id";
import { withItemHidden } from "../../domain/visibility";
import { itemVisibility } from "../visibility";
import type { PanelProps } from "../contentProps";

export function ProjectsPanel({ content, set, header }: PanelProps & { header?: ListHeader }) {
  return (
    <MasterDetailList
      title="Proyectos"
      memoryKey="admin-projects"
      header={header}
      icon={FolderOpen}
      pinned={[
        {
          id: "cabecera",
          label: "Cabecera",
          content: (
            <div className="grid gap-3">
              <IconField
                label="Título"
                value={content.projects.title}
                onChange={(v) => set(["projects", "title"], v)}
                icon={content.projects.titleIcon}
                onIconChange={(v) => set(["projects", "titleIcon"], v)}
              />
            </div>
          ),
        },
      ]}
      items={content.projects.items}
      onChange={(v) => set(["projects", "items"], v)}
      visibility={itemVisibility(content.projects.items, (v) => set(["projects", "items"], v))}
      getItemId={(item, index) => item?.id ?? index}
      getItemLabel={(item) => item?.title || "Sin título"}
      createLabel="Añadir"
      createPlaceholder="Nombre del nuevo proyecto…"
      emptyMessage="Aún no hay proyectos. Crea el primero arriba."
      onCreate={(label) => {
        const created = {
          id: newId("p"),
          title: label,
          description: "",
          techs: [],
          images: [],
          href: "",
          repo: false,
          github: "",
          showGithub: true,
        };
        set(["projects", "items"], [
          ...content.projects.items,
          created,
        ]);
        return created;
      }}
      renderItem={(item, _, patch) => (
        <div className="grid gap-3">
          <Field
            label="Título"
            value={item.title}
            onChange={(v) => patch({ ...item, title: v })}
          />
          <TextArea
            label="Descripción"
            value={item.description}
            onChange={(v) => patch({ ...item, description: v })}
          />
          <TextArea
            label="Presentación del modal (un párrafo por línea; vacía = la descripción)"
            value={item.overview}
            rows={5}
            onChange={(v) => patch({ ...item, overview: v })}
          />
          <ListEditor
            label="Ficha del modal"
            items={item.facts}
            onChange={(facts) => patch({ ...item, facts })}
            setHidden={withItemHidden}
            createItem={() => ({ label: "", value: "" })}
            itemLabel={(fact, i) => fact.label || `Dato ${i + 1}`}
            renderItem={(fact, __, patchFact) => (
              <div className="grid gap-2 sm:grid-cols-[1fr_2fr]">
                <Field
                  label="Etiqueta"
                  value={fact.label}
                  placeholder="Tipo"
                  onChange={(label) => patchFact({ ...fact, label })}
                />
                <Field
                  label="Valor"
                  value={fact.value}
                  placeholder="Sitio web y portal"
                  onChange={(value) => patchFact({ ...fact, value })}
                />
              </div>
            )}
          />
          <TextArea
            label="Puntos clave del modal (uno por línea)"
            value={(item.details ?? []).join("\n")}
            rows={4}
            onChange={(v) => patch({ ...item, details: toLines(v) })}
          />
          <ListEditor
            label="Apartados del modal"
            items={item.sections}
            onChange={(sections) => patch({ ...item, sections })}
            setHidden={withItemHidden}
            createItem={() => ({ title: "", items: [] })}
            itemLabel={(section, i) => section.title || `Apartado ${i + 1}`}
            renderItem={(section, __, patchSection) => (
              <div className="grid gap-2">
                <Field
                  label="Título"
                  value={section.title}
                  onChange={(title) => patchSection({ ...section, title })}
                />
                <TextArea
                  label="Puntos (uno por línea)"
                  value={section.items.join("\n")}
                  rows={4}
                  onChange={(v) => patchSection({ ...section, items: toLines(v) })}
                />
              </div>
            )}
          />
          <TechChips
            label="Techs"
            value={item.techs || []}
            onChange={(v) => patch({ ...item, techs: v })}
          />
          <Field
            label="URL de «Ver proyecto»"
            value={item.href}
            placeholder="https://… (vacío = sin «Ver proyecto»)"
            onChange={(v) => patch({ ...item, href: v })}
          />
          <CheckField
            label="Icono enlace externo"
            hint={
              item.href?.trim()
                ? "Solo cambia el icono de «Ver proyecto» (↗ en vez de →)."
                : "Sin URL, la tarjeta no muestra «Ver proyecto»."
            }
            checked={item.repo}
            onChange={(v) => patch({ ...item, repo: v })}
          />
          <Field
            label="Repositorio de GitHub"
            type="url"
            value={item.github}
            placeholder="https://github.com/usuario/repo (vacío = sin botón)"
            onChange={(v) => patch({ ...item, github: v })}
          />
          <CheckField
            label="Mostrar botón de GitHub"
            hint={
              item.github?.trim()
                ? "Icono de GitHub a la izquierda de «Ver proyecto»; abre el repositorio."
                : "Sin URL del repositorio, la tarjeta no muestra el botón."
            }
            checked={item.showGithub !== false}
            onChange={(v) => patch({ ...item, showGithub: v })}
          />
          <ImageManager
            label="Imágenes del proyecto"
            folder={projectFolder(item)}
            images={item.images || []}
            onChange={(v) => patch({ ...item, images: v })}
          />
        </div>
      )}
    />
  );
}
