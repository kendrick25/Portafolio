// Footer: textos del pie y redes sociales
import { Share2 } from "lucide-react";
import { MasterDetailList } from "../../../shared/presentation/ui/MasterDetailList";
import { Field } from "../molecules/Field";
import { IconField } from "../organisms/IconField";
import { newId } from "../../../shared/application/id";
import { itemVisibility } from "../visibility";
import type { PanelProps } from "../contentProps";

export function FooterPanel({ content, set }: PanelProps) {
  return (
    <MasterDetailList
      title="Footer"
      memoryKey="admin-footer"
      icon={Share2}
      pinned={[
        {
          id: "textos",
          label: "Textos",
          content: (
            <div className="grid gap-3">
              <Field
                label="Copyright (nombre)"
                value={content.footer.copyrightName}
                onChange={(v) => set(["footer", "copyrightName"], v)}
              />
              <Field
                label="Aria nav pie"
                value={content.footer.linksLabel}
                onChange={(v) => set(["footer", "linksLabel"], v)}
              />
            </div>
          ),
        },
      ]}
      itemsLabel="Redes"
      items={content.footer.socials}
      onChange={(v) => set(["footer", "socials"], v)}
      visibility={itemVisibility(content.footer.socials, (v) => set(["footer", "socials"], v))}
      getItemLabel={(item) => item?.label || "Sin label"}
      createLabel="Añadir"
      createPlaceholder="Label de la red…"
      emptyMessage="Sin redes sociales. Crea la primera arriba."
      onCreate={(label) => {
        const created = {
          id: newId("social"),
          href: "https://",
          label,
          icon: "Link2",
        };
        set(["footer", "socials"], [
          ...content.footer.socials,
          created,
        ]);
        return created;
      }}
      renderItem={(item, _, patch) => (
        <div className="grid gap-3">
          <IconField
            label="Label"
            value={item.label}
            onChange={(v) => patch({ ...item, label: v })}
            icon={item.icon}
            onIconChange={(v) => patch({ ...item, icon: v })}
          />
          <Field
            label="Href"
            value={item.href}
            onChange={(v) => patch({ ...item, href: v })}
          />
        </div>
      )}
    />
  );
}
