// Tab Tema: presets de temporada + temas guardados + grupos de colores
import { useEffect, useState } from "react";
import { Palette, Save, Trash2 } from "lucide-react";
import { MasterDetailList } from "../../shared/presentation/ui/MasterDetailList";
import { ColorField } from "./ColorField";
import {
  THEME_PRESETS,
  applyThemePreset,
  loadSavedThemes,
  saveSavedThemes,
} from "../../shared/application/theme/themePresets";
import { defaultTheme, type Theme } from "../../shared/application/theme/defaultTheme";
import type { ThemePreset } from "../../shared/application/theme/themePresets";
import type { ContentPath } from "./fields";

/** Escribe un color en una ruta del tema (["home", "ctaPrimary", "bg"]) */
type SetTheme = (path: ContentPath, value: string) => void;
/** Reemplaza el tema completo (presets / temas guardados) */
type ApplyFullTheme = (theme: Theme) => void;

const GROUPS = [
  { id: "page", label: "Página" },
  { id: "brand", label: "Marca" },
  { id: "nav", label: "Navegación" },
  { id: "sectionTitle", label: "Títulos" },
  { id: "home", label: "Home" },
  { id: "badge", label: "Badges" },
  { id: "about", label: "Acerca" },
  { id: "projects", label: "Proyectos" },
  { id: "certificates", label: "Certificados" },
  { id: "contact", label: "Contacto" },
  { id: "footer", label: "Footer" },
  { id: "loading", label: "Carga" },
  { id: "widget", label: "Widget" },
];

function CF({ label, path, theme, setTheme }: { label: string; path: string[]; theme: Theme; setTheme: SetTheme }) {
  let value: unknown = theme;
  for (const key of path) value = (value as Record<string, unknown> | undefined)?.[key];
  return (
    <ColorField
      label={label}
      value={value as string}
      onChange={(v) => setTheme(path, v)}
    />
  );
}

function GroupFields({ id, theme, setTheme }: { id: string; theme: Theme; setTheme: SetTheme }) {
  const C = (label: string, path: string[]) => (
    <CF key={path.join(".")} label={label} path={path} theme={theme} setTheme={setTheme} />
  );

  switch (id) {
    case "page":
      return (
        <div className="grid gap-3">
          {C("Fondo de página", ["page", "background"])}
          {C("Texto de página", ["page", "text"])}
        </div>
      );
    case "brand":
      return (
        <div className="grid gap-3">
          {C("Prefijo", ["brand", "prefix"])}
          {C("Medio", ["brand", "middle"])}
          {C("Sufijo", ["brand", "suffix"])}
          {C("Tag", ["brand", "tag"])}
        </div>
      );
    case "nav":
      return (
        <div className="grid gap-3">
          {C("Color base", ["nav", "base"])}
          {C("Barra · fondo", ["nav", "barBg"])}
          {C("Barra · borde", ["nav", "barBorder"])}
          {C("Menú móvil · fondo", ["nav", "menuBg"])}
        </div>
      );
    case "sectionTitle":
      return (
        <div className="grid gap-3">
          {C("Gradiente desde", ["sectionTitle", "from"])}
          {C("Gradiente hasta", ["sectionTitle", "to"])}
        </div>
      );
    case "home":
      return (
        <div className="grid gap-3">
          {C("Saludo desde", ["home", "greetingFrom"])}
          {C("Saludo hasta", ["home", "greetingTo"])}
          {C("Nombre desde", ["home", "nameFrom"])}
          {C("Nombre hasta", ["home", "nameTo"])}
          {C("Párrafo", ["home", "paragraph"])}
          {C("CTA1 · fondo", ["home", "ctaPrimary", "bg"])}
          {C("CTA1 · texto", ["home", "ctaPrimary", "text"])}
          {C("CTA1 · borde", ["home", "ctaPrimary", "border"])}
          {C("CTA1 · fondo hover", ["home", "ctaPrimary", "hoverBg"])}
          {C("CTA1 · texto hover", ["home", "ctaPrimary", "hoverText"])}
          {C("CTA2 · fondo", ["home", "ctaSecondary", "bg"])}
          {C("CTA2 · texto", ["home", "ctaSecondary", "text"])}
          {C("CTA2 · borde", ["home", "ctaSecondary", "border"])}
          {C("CTA2 · fondo hover", ["home", "ctaSecondary", "hoverBg"])}
          {C("CTA2 · texto hover", ["home", "ctaSecondary", "hoverText"])}
        </div>
      );
    case "badge":
      return (
        <div className="grid gap-3">
          {C("Azul · fondo", ["badge", "blue", "bg"])}
          {C("Azul · texto", ["badge", "blue", "text"])}
          {C("Azul · hover", ["badge", "blue", "hoverBg"])}
          {C("Verde · fondo", ["badge", "green", "bg"])}
          {C("Verde · texto", ["badge", "green", "text"])}
          {C("Verde · hover", ["badge", "green", "hoverBg"])}
        </div>
      );
    case "about":
      return (
        <div className="grid gap-3">
          {C("Texto", ["about", "bodyText"])}
          {C("Atenuado", ["about", "muted"])}
          {C("Fuerte", ["about", "strong"])}
          {C("Icono educación", ["about", "eduIcon"])}
          {C("Icono experiencia", ["about", "expIcon"])}
          {C("Borde panel", ["about", "panelBorder"])}
          {C("Fondo panel", ["about", "panelBg"])}
        </div>
      );
    case "projects":
      return (
        <div className="grid gap-3">
          {C("Borde", ["projects", "cardBorder"])}
          {C("Fondo", ["projects", "cardBg"])}
          {C("Hover borde", ["projects", "hoverBorder"])}
          {C("Título", ["projects", "title"])}
          {C("Cuerpo", ["projects", "body"])}
          {C("Enlace", ["projects", "link"])}
          {C("Enlace hover", ["projects", "linkHover"])}
        </div>
      );
    case "certificates":
      return (
        <div className="grid gap-3">
          {C("Borde", ["certificates", "cardBorder"])}
          {C("Fondo", ["certificates", "cardBg"])}
          {C("Hover borde", ["certificates", "hoverBorder"])}
          {C("Icono fondo", ["certificates", "iconBg"])}
          {C("Icono", ["certificates", "icon"])}
          {C("Título", ["certificates", "title"])}
          {C("Cuerpo", ["certificates", "body"])}
          {C("Enlace", ["certificates", "link"])}
          {C("Enlace hover", ["certificates", "linkHover"])}
        </div>
      );
    case "contact":
      return (
        <div className="grid gap-3">
          {C("Input · fondo", ["contact", "inputBg"])}
          {C("Input · borde", ["contact", "inputBorder"])}
          {C("Input · texto", ["contact", "inputText"])}
          {C("Placeholder", ["contact", "placeholder"])}
          {C("Focus · borde", ["contact", "focusBorder"])}
          {C("Focus · anillo", ["contact", "focusRing"])}
          {C("Iconos", ["contact", "icon"])}
          {C("Botón · fondo", ["contact", "buttonBg"])}
          {C("Botón · texto", ["contact", "buttonText"])}
          {C("Éxito", ["contact", "success"])}
          {C("Error", ["contact", "error"])}
        </div>
      );
    case "footer":
      return (
        <div className="grid gap-3">
          {C("Fondo", ["footer", "bg"])}
          {C("Borde", ["footer", "border"])}
          {C("Marca", ["footer", "brand"])}
          {C("Marca medio", ["footer", "brandMiddle"])}
          {C("Marca sufijo", ["footer", "brandSuffix"])}
          {C("Atenuado", ["footer", "muted"])}
          {C("Enlace", ["footer", "link"])}
          {C("Enlace hover", ["footer", "linkHover"])}
          {C("Social · borde", ["footer", "socialBorder"])}
          {C("Social · texto", ["footer", "socialText"])}
          {C("Social · hover texto", ["footer", "socialHover"])}
          {C("Social · hover borde", ["footer", "socialHoverBorder"])}
          {C("Social · hover fondo", ["footer", "socialHoverBg"])}
        </div>
      );
    case "loading":
      return (
        <div className="grid gap-3">
          {C("Fondo", ["loading", "bg"])}
          {C("Texto", ["loading", "text"])}
          {C("Acento", ["loading", "accent"])}
          {C("Acento 2", ["loading", "accent2"])}
          {C("Barra", ["loading", "bar"])}
          {C("Riel", ["loading", "track"])}
        </div>
      );
    case "widget":
      return (
        <div className="grid gap-3">
          {C("Acento (puntos / anillo)", ["widget", "accent"])}
          {C("Progreso scroll · desde", ["widget", "progressFrom"])}
          {C("Progreso scroll · hasta", ["widget", "progressTo"])}
          {C("Botón ↑ · fondo", ["widget", "topBg"])}
          {C("Etiqueta de sección", ["widget", "label"])}
          {C("Punto inactivo (borde)", ["widget", "dotIdle"])}
        </div>
      );
    default:
      return null;
  }
}

function Swatch({ theme }: { theme: Theme }) {
  const bits = [
    theme?.page?.background,
    theme?.sectionTitle?.to,
    theme?.brand?.middle,
    theme?.home?.ctaSecondary?.bg,
    theme?.certificates?.icon,
  ].filter(Boolean);
  return (
    <span className="flex -space-x-1.5 shrink-0" aria-hidden="true">
      {bits.map((c, i) => (
        <span
          key={i}
          className="size-4 rounded-full border border-black/40"
          style={{ backgroundColor: c }}
        />
      ))}
    </span>
  );
}

/** Presets de temporada + guardar/cargar temas personalizados */
function ThemePresetsBar({ theme, applyFullTheme }: { theme: Theme; applyFullTheme: ApplyFullTheme }) {
  const [saved, setSaved] = useState(() => loadSavedThemes());
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(""), 2200);
    return () => clearTimeout(t);
  }, [msg]);

  const applyPreset = (preset: ThemePreset | { name: string; theme: Theme }) => {
    applyFullTheme(applyThemePreset(preset));
    setMsg(`Paleta «${preset.name}» aplicada`);
  };

  const saveCurrent = () => {
    const label = name.trim();
    if (!label) {
      setMsg("Ponle un nombre al tema");
      return;
    }
    const entry = {
      id: `th-${Date.now()}`,
      name: label,
      theme: structuredClone(theme),
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...saved];
    if (saveSavedThemes(next)) {
      setSaved(next);
      setName("");
      setMsg(`Tema «${label}» guardado`);
    } else {
      setMsg("No se pudo guardar (localStorage)");
    }
  };

  const removeSaved = (id: string) => {
    const next = saved.filter((t) => t.id !== id);
    setSaved(next);
    saveSavedThemes(next);
    setMsg("Tema eliminado");
  };

  return (
    <section className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-4">
      <h3 className="text-sm font-semibold text-cyan-300 tracking-wide flex items-center gap-2">
        <Palette aria-hidden="true" className="size-4" />
        Paletas y temas guardados
      </h3>

      {/* Presets de temporada */}
      <div className="space-y-2">
        <p className="text-xs text-gray-500">
          Temporada — reemplaza los colores actuales por la paleta (luego puedes
          ajustar a mano y guardar).
        </p>
        <div className="flex flex-wrap gap-2">
          {THEME_PRESETS.map((p) => {
            const preview = applyThemePreset(p);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                title={p.hint}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-white/10 bg-white/[0.04] text-xs text-gray-200 hover:border-cyan-400/50 hover:text-white min-h-9 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <Swatch theme={preview} />
                <span className="font-medium">{p.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Guardar actual */}
      <div className="space-y-2 border-t border-white/10 pt-3">
        <p className="text-xs text-gray-500">
          Guarda la configuración de colores actual para reutilizarla.
        </p>
        <div className="flex flex-wrap gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                saveCurrent();
              }
            }}
            placeholder="Nombre (p. ej. «Mi marca azul»)"
            className="flex-1 min-w-[12rem] bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-blue-500/50 focus-visible:ring-2 focus-visible:ring-blue-500/40"
          />
          <button
            type="button"
            onClick={saveCurrent}
            className="inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded bg-cyan-600 hover:bg-cyan-500 text-white min-h-9 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            <Save aria-hidden="true" className="size-3.5" />
            Guardar actual
          </button>
        </div>
        {msg ? (
          <p className="text-xs text-cyan-300" role="status">
            {msg}
          </p>
        ) : null}
      </div>

      {/* Lista de guardados */}
      {saved.length > 0 && (
        <div className="space-y-2 border-t border-white/10 pt-3">
          <p className="text-xs text-gray-500">Tus temas ({saved.length})</p>
          <ul className="space-y-2">
            {saved.map((t) => (
              <li
                key={t.id}
                className="flex flex-wrap items-center gap-2 rounded border border-white/10 bg-black/20 px-3 py-2"
              >
                <Swatch theme={t.theme} />
                <span className="flex-1 min-w-[8rem] text-sm text-gray-200 truncate">
                  {t.name}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    applyFullTheme(structuredClone(t.theme));
                    setMsg(`Tema «${t.name}» aplicado`);
                  }}
                  className="text-xs px-2.5 py-1.5 rounded bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25 min-h-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  Aplicar
                </button>
                <button
                  type="button"
                  onClick={() => removeSaved(t.id)}
                  aria-label={`Eliminar ${t.name}`}
                  className="p-1.5 rounded text-gray-500 hover:text-red-400 min-h-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
                >
                  <Trash2 aria-hidden="true" className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="border-t border-white/10 pt-3">
        <button
          type="button"
          onClick={() => {
            applyFullTheme(structuredClone(defaultTheme));
            setMsg("Restaurado el Default del sitio");
          }}
          className="text-xs text-gray-400 hover:text-white underline underline-offset-2 min-h-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
        >
          Restaurar paleta Default
        </button>
      </div>
    </section>
  );
}

/**
 * @param theme - tema actual (resuelto)
 * @param setTheme - set(["theme", ...path], value) por color
 * @param applyFullTheme - reemplaza theme completo
 */
export function ThemePanel({
  theme,
  setTheme,
  applyFullTheme,
}: {
  theme: Theme;
  setTheme: SetTheme;
  applyFullTheme: ApplyFullTheme;
}) {
  return (
    <div className="space-y-4">
      <ThemePresetsBar
        theme={theme}
        applyFullTheme={applyFullTheme || (() => {})}
      />
      <MasterDetailList
        title="Tema"
        icon={Palette}
        items={GROUPS}
        onChange={() => {}}
        selectOnly
        getItemId={(item) => item.id}
        getItemLabel={(item) => item.label}
        emptyMessage="Sin grupos de tema."
        renderItem={(group) => (
          <div>
            <h4 className="text-sm font-semibold text-cyan-200 mb-3 tracking-tight">
              {group.label}
            </h4>
            <GroupFields id={group.id} theme={theme} setTheme={setTheme} />
          </div>
        )}
      />
    </div>
  );
}
