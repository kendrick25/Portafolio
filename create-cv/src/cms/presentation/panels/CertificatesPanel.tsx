// Certificados: cabecera de la sección y datos de cada certificado
import { Award } from "lucide-react";
import { MasterDetailList, type ListHeader } from "../../../shared/presentation/ui/MasterDetailList";
import { Field } from "../molecules/Field";
import { TextArea } from "../molecules/TextArea";
import { DateField } from "../molecules/DateField";
import { IconField } from "../organisms/IconField";
import { TechChips } from "../organisms/TechChips";
import { ImageManager } from "../organisms/ImageManager";
import { newId } from "../../../shared/application/id";
import { itemVisibility } from "../visibility";
import { HideableBlock } from "../molecules/HideableBlock";
import type { PanelProps } from "../contentProps";

export function CertificatesPanel({ content, set, header }: PanelProps & { header?: ListHeader }) {
  return (
    <MasterDetailList
      title="Certificados"
      memoryKey="admin-certificates"
      header={header}
      icon={Award}
      pinned={[
        {
          id: "cabecera",
          label: "Cabecera",
          content: (
            <div className="grid gap-3">
              <IconField
                label="Título"
                value={content.certificates.title}
                onChange={(v) => set(["certificates", "title"], v)}
                icon={content.certificates.titleIcon}
                onIconChange={(v) => set(["certificates", "titleIcon"], v)}
              />
              <HideableBlock id="certificates.description" name="la descripción" content={content} set={set}>
                <TextArea
                  label="Descripción"
                  value={content.certificates.description}
                  onChange={(v) => set(["certificates", "description"], v)}
                />
              </HideableBlock>
            </div>
          ),
        },
      ]}
      items={content.certificates.items}
      onChange={(v) => set(["certificates", "items"], v)}
      visibility={itemVisibility(content.certificates.items, (v) => set(["certificates", "items"], v))}
      getItemId={(item, index) => item?.id ?? index}
      getItemLabel={(item) => item?.title || "Sin título"}
      createLabel="Añadir"
      createPlaceholder="Nombre del certificado…"
      emptyMessage="Aún no hay certificados. Crea el primero arriba."
      onCreate={(label) => {
        const created = {
          id: newId("c"),
          title: label,
          issuer: "",
          date: "",
          techs: [],
          images: [],
          href: "",
          icon: "Award",
        };
        set(["certificates", "items"], [
          ...content.certificates.items,
          created,
        ]);
        return created;
      }}
      renderItem={(item, _, patch) => (
        <div className="grid gap-3">
          <IconField
            label="Título"
            value={item.title}
            onChange={(v) => patch({ ...item, title: v })}
            icon={item.icon}
            onIconChange={(v) => patch({ ...item, icon: v })}
          />
          <Field
            label="Emisor"
            value={item.issuer}
            onChange={(v) => patch({ ...item, issuer: v })}
          />
          <DateField
            label="Fecha"
            value={item.date}
            onChange={(v) => patch({ ...item, date: v })}
          />
          <Field
            label="URL"
            value={item.href || ""}
            onChange={(v) => patch({ ...item, href: v })}
          />
          <TechChips
            label="Techs"
            value={item.techs || []}
            onChange={(v) => patch({ ...item, techs: v })}
          />
          <ImageManager
            label="Imágenes"
            folder="certificates"
            images={item.images || []}
            onChange={(v) => patch({ ...item, images: v })}
          />
        </div>
      )}
    />
  );
}
