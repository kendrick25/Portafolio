import { ColorField } from "../molecules/ColorField";
import type { Theme } from "../../../shared/application/theme/defaultTheme";
import type { SetTheme } from "../themeProps";

function ThemeColorField({ label, path, theme, setTheme }: { label: string; path: string[]; theme: Theme; setTheme: SetTheme }) {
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

export function ThemeColors({ id, theme, setTheme }: { id: string; theme: Theme; setTheme: SetTheme }) {
  const C = (label: string, path: string[]) => (
    <ThemeColorField key={path.join(".")} label={label} path={path} theme={theme} setTheme={setTheme} />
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
          {C("Acento 1", ["brand", "middle"])}
          {C("Acento 2", ["brand", "suffix"])}
          <p className="text-xs text-gray-400">Qué parte del texto lleva cada acento se elige en Header → Marca.</p>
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
