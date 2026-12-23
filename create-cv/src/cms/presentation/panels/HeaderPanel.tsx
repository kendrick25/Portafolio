// Header: la marca y los enlaces de navegación
import { Menu } from "lucide-react";
import { MasterDetailList } from "../../../shared/presentation/ui/MasterDetailList";
import type { Theme } from "../../../shared/application/theme/defaultTheme";
import type { NavLink } from "../../domain/types";
import { Field } from "../molecules/Field";
import { CheckField } from "../molecules/CheckField";
import { ColorField } from "../molecules/ColorField";
import { IconField } from "../organisms/IconField";
import { BrandEditor } from "../organisms/BrandEditor";
import { linkedSection } from "../../domain/pageSections";
import { itemVisibility } from "../visibility";
import type { PanelProps } from "../contentProps";

export function HeaderPanel({
  content,
  set,
  setNav,
  theme,
}: PanelProps & {
  /** El orden del menú también es el de las secciones de la página */
  setNav: (nav: NavLink[]) => void;
  theme: Theme;
}) {
  return (
    <MasterDetailList
      title="Header"
      memoryKey="admin-header"
      icon={Menu}
      pinned={[
        {
          id: "marca",
          label: "Marca",
          content: (
            <div className="grid gap-3">
              <BrandEditor
                parts={content.brand.parts}
                theme={content.theme}
                onChange={(parts) => set(["brand", "parts"], parts)}
              />
            </div>
          ),
        },
      ]}
      itemsLabel="Navegación"
      items={content.nav}
      onChange={(v) => setNav(v)}
      getItemLabel={(item) => item?.label || "Sin label"}
      canDelete={false}
      visibility={itemVisibility(content.nav, setNav)}
      renderItem={(item, _, patch) => (
        <div className="grid gap-3">
          {/* El icono solo sale en los que van como botón */}
          {item.button ? (
            <IconField
              label="Label"
              value={item.label}
              onChange={(v) => patch({ ...item, label: v })}
              icon={item.icon}
              onIconChange={(v) => patch({ ...item, icon: v })}
            />
          ) : (
            <Field
              label="Label"
              value={item.label}
              onChange={(v) => patch({ ...item, label: v })}
            />
          )}
          {/* Los de sección tienen su destino fijo */}
          {linkedSection(item.href) ? null : (
            <Field
              label="Href"
              value={item.href}
              onChange={(v) => patch({ ...item, href: v })}
            />
          )}
          <CheckField
            label="Mostrar como botón"
            hint="Mismo estilo que los botones del hero (colores: Tema → Hero → CTA2)."
            checked={item.button}
            onChange={(v) => patch({ ...item, button: v })}
          />
          {item.button ? null : (
            <>
              <ColorField
                label="Color"
                value={item.color || theme.nav.base}
                onChange={(v) => patch({ ...item, color: v })}
              />
              <ColorField
                label="Color hover (con alfa)"
                value={item.hoverColor || item.color || theme.nav.base}
                onChange={(v) => patch({ ...item, hoverColor: v })}
              />
            </>
          )}
        </div>
      )}
    />
  );
}
