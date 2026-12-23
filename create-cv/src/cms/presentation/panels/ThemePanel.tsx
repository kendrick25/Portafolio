// Tab Tema: presets de temporada + temas guardados + grupos de colores
import { Palette } from "lucide-react";
import { MasterDetailList } from "../../../shared/presentation/ui/MasterDetailList";
import type { Theme } from "../../../shared/application/theme/defaultTheme";
import type { PanelProps } from "../contentProps";
import type { SetTheme, ApplyFullTheme } from "../themeProps";
import { ThemeColors } from "../organisms/ThemeColors";
import { ThemePresets } from "../organisms/ThemePresets";
import { ThemePaintEditor } from "../organisms/ThemePaintEditor";

const GROUPS = [
  { id: "page", label: "Página" },
  { id: "brand", label: "Marca" },
  { id: "nav", label: "Navegación" },
  { id: "sectionTitle", label: "Títulos" },
  { id: "home", label: "Hero" },
  { id: "badge", label: "Badges" },
  { id: "about", label: "Acerca" },
  { id: "projects", label: "Proyectos" },
  { id: "certificates", label: "Certificados" },
  { id: "contact", label: "Contacto" },
  { id: "footer", label: "Footer" },
  { id: "loading", label: "Carga" },
  { id: "widget", label: "Widget" },
];

/**
 * @param content, set - contenido y edición por ruta (pintado al cambiar de modo)
 * @param theme - tema actual (resuelto)
 * @param setTheme - set(["theme", ...path], value) por color
 * @param applyFullTheme - reemplaza theme completo
 */
export function ThemePanel({
  content,
  set,
  theme,
  setTheme,
  applyFullTheme,
}: PanelProps & {
  theme: Theme;
  setTheme: SetTheme;
  applyFullTheme: ApplyFullTheme;
}) {
  return (
    <div className="space-y-4">
      <ThemePresets
        theme={theme}
        applyFullTheme={applyFullTheme || (() => {})}
      />
      <ThemePaintEditor content={content} set={set} />
      <MasterDetailList
        title="Tema"
        memoryKey="admin-theme"
        icon={Palette}
        items={GROUPS}
        onChange={() => {}}
        selectOnly
        getItemId={(item) => item.id}
        getItemLabel={(item) => item.label}
        emptyMessage="Sin grupos de tema."
        renderItem={(group) => <ThemeColors id={group.id} theme={theme} setTheme={setTheme} />}
      />
    </div>
  );
}
