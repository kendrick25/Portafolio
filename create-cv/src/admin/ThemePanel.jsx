// Tab Tema: grupos de colores en MasterDetailList (lista fija, solo selección)
import { Palette } from "lucide-react";
import { MasterDetailList } from "./MasterDetailList";
import { ColorField } from "./ColorField";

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

function CF({ label, path, theme, setTheme }) {
  let value = theme;
  for (const key of path) value = value?.[key];
  return (
    <ColorField
      label={label}
      value={value}
      onChange={(v) => setTheme(path, v)}
    />
  );
}

function GroupFields({ id, theme, setTheme }) {
  const C = (label, path) => (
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
          {C("Icono", ["sectionTitle", "icon"])}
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
          {C("CTA1 · hover", ["home", "ctaPrimary", "hoverBg"])}
          {C("CTA2 · fondo", ["home", "ctaSecondary", "bg"])}
          {C("CTA2 · texto", ["home", "ctaSecondary", "text"])}
          {C("CTA2 · borde", ["home", "ctaSecondary", "border"])}
          {C("CTA2 · hover", ["home", "ctaSecondary", "hoverBg"])}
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

export function ThemePanel({ theme, setTheme }) {
  return (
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
  );
}
