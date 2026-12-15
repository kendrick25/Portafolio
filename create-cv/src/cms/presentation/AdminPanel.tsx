import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Download,
  Eye,
  FolderOpen,
  GraduationCap,
  Info,
  Maximize2,
  Menu,
  Minimize2,
  Save,
  Share2,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useContent } from "../application/useContent";
import { updatePath } from "../application/updatePath";
import { useBodyScrollLock } from "../../shared/presentation/hooks/scroll";
import { useModalFocus } from "../../shared/presentation/hooks/focus";
import { ColorField } from "./ColorField";
import { MasterDetailList } from "../../shared/presentation/ui/MasterDetailList";
import { ScrollArea } from "../../shared/presentation/ui/ScrollArea";
import { ImageManager } from "./ImageManager";
import { MediaField } from "./MediaField";
import { ThemePanel } from "./ThemePanel";
import { HomePanel } from "./HomePanel";
import { LibraryPanel } from "./LibraryPanel";
import { AboutPanel } from "./AboutPanel";
import { ServicesPanel } from "./ServicesPanel";
import {
  AdminSection,
  ArrayChips,
  CheckField,
  DateField,
  Field,
  IconPicker,
  TextArea,
  TechChips,
  type ContentPath,
} from "./fields";
import type { ContentStatus } from "../application";
import type { Theme } from "../../shared/application/theme/defaultTheme";
import type { LucideIcon } from "lucide-react";

interface Toast {
  id: number;
  text: string;
  tone: "info" | "ok" | "err";
  icon: LucideIcon;
}

const TABS = [
  { id: "theme", label: "Tema" },
  { id: "site", label: "Sitio / Nav" },
  { id: "home", label: "Home" },
  { id: "about", label: "Acerca" },
  { id: "projects", label: "Proyectos" },
  { id: "certificates", label: "Certificados" },
  { id: "services", label: "Servicios" },
  { id: "contact", label: "Contacto" },
  { id: "footer", label: "Footer" },
  { id: "library", label: "Biblioteca" },
];

const toolbarBtn =
  "w-8 h-8 grid place-items-center rounded text-gray-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 shrink-0";

const TOAST_META: Partial<Record<ContentStatus, Omit<Toast, "id">>> = {
  saving: { text: "Guardando…", tone: "info", icon: Info },
  saved: { text: "Guardado en disco ✓", tone: "ok", icon: CheckCircle2 },
  error: {
    text: "Error al guardar (¿npm run dev?)",
    tone: "err",
    icon: AlertCircle,
  },
  imported: { text: "JSON importado ✓", tone: "ok", icon: CheckCircle2 },
  reset: { text: "Contenido restaurado", tone: "ok", icon: CheckCircle2 },
};

export function AdminPanel({ onClose }: { onClose: () => void }) {
  const {
    content,
    updateContent,
    saveToDisk,
    commitContent,
    exportJson,
    importJson,
    resetContent,
    status,
    lastSavedAt,
    theme,
  } = useContent();
  const [tab, setTab] = useState("theme");
  const [expanded, setExpanded] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (path: ContentPath, value: unknown) =>
    updateContent((prev) => updatePath(prev, path, value));

  const setTheme = (path: ContentPath, value: string) => set(["theme", ...path], value);

  /** Reemplaza el tema completo (presets / temas guardados) */
  const applyFullTheme = (nextTheme: Theme) => set(["theme"], nextTheme);

  useEffect(() => {
    if (!status || status === "idle") return;
    const meta = TOAST_META[status];
    if (!meta) return;
    setToast({ id: Date.now(), ...meta });
    clearTimeout(toastTimer.current);
    if (status !== "saving") {
      toastTimer.current = setTimeout(() => setToast(null), 2800);
    }
    return () => clearTimeout(toastTimer.current);
  }, [status, lastSavedAt]);

  // Bloquea el scroll de la página de fondo mientras el panel está abierto
  useBodyScrollLock();
  const dialogRef = useRef<HTMLDivElement>(null);
  useModalFocus(dialogRef, true, onClose);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Panel de administración local"
      className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex"
      onWheel={(e) => {
        // No dejar que la rueda scrollee el fondo (solo el panel interno)
        if (e.target === e.currentTarget) e.preventDefault();
      }}
      onTouchMove={(e) => {
        if (e.target === e.currentTarget) e.preventDefault();
      }}
    >
      <div
        className={`ml-auto h-full bg-zinc-950 border-l border-white/10 flex flex-col shadow-2xl ${
          expanded ? "w-full max-w-none" : "w-full max-w-2xl"
        }`}
      >
        <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10 bg-zinc-900/80">
          <div className="flex items-center gap-2 min-w-0">
            <SlidersHorizontal
              aria-hidden="true"
              className="size-4 text-cyan-400 shrink-0"
            />
            <div className="min-w-0">
              <h2 className="font-semibold text-sm">Panel local</h2>
              <p className="text-[11px] text-gray-500 truncate">
                Textos · iconos · imágenes · tema
                {lastSavedAt
                  ? ` · ${lastSavedAt.toLocaleTimeString()}`
                  : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 flex-wrap justify-end">
            <button
              type="button"
              onClick={saveToDisk}
              className="inline-flex items-center gap-1.5 text-xs px-2.5 py-2 rounded bg-emerald-600 hover:bg-emerald-500 text-white min-h-9 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 shrink-0"
            >
              <Save aria-hidden="true" className="size-3.5" />
              Guardar
            </button>
            <button
              type="button"
              onClick={exportJson}
              className={toolbarBtn}
              title="Exportar JSON"
              aria-label="Exportar JSON"
            >
              <Download aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className={toolbarBtn}
              title="Importar JSON"
              aria-label="Importar JSON"
            >
              <Upload aria-hidden="true" className="size-4" />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) await importJson(f);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => {
                if (confirm("¿Restaurar contenido por defecto?"))
                  resetContent();
              }}
              className={toolbarBtn}
              title="Restaurar"
              aria-label="Restaurar contenido"
            >
              <Trash2 aria-hidden="true" className="size-4" />
            </button>
            <a
              href="#home"
              onClick={onClose}
              className={toolbarBtn}
              title="Ver página"
              aria-label="Ver página"
            >
              <Eye aria-hidden="true" className="size-4" />
            </a>
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className={toolbarBtn}
              title={expanded ? "Contraer panel" : "Expandir a pantalla completa"}
              aria-label={expanded ? "Contraer panel" : "Expandir a pantalla completa"}
              aria-pressed={expanded}
            >
              {expanded ? (
                <Minimize2 aria-hidden="true" className="size-4" />
              ) : (
                <Maximize2 aria-hidden="true" className="size-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar panel"
              className={toolbarBtn}
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        </header>

        <ScrollArea
          as="nav"
          axis="x"
          aria-label="Secciones del panel"
          outerClassName="shrink-0 border-b border-white/10 px-3 pt-2 pb-2"
          className="flex gap-1"
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`text-xs px-3 py-2 rounded whitespace-nowrap min-h-9 transition-colors ${
                tab === t.id
                  ? "bg-cyan-500/20 text-cyan-200"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {t.label}
            </button>
          ))}
        </ScrollArea>

        <ScrollArea outerClassName="flex-1 pr-(--sb-edge)" className="p-4 pr-2 space-y-4">
          {tab === "library" && (
            <LibraryPanel
              content={content}
              updateContent={updateContent}
              commitContent={commitContent}
              onOpenTab={setTab}
            />
          )}

          {tab === "theme" && (
            <ThemePanel
              theme={theme}
              setTheme={setTheme}
              applyFullTheme={applyFullTheme}
            />
          )}

          {tab === "site" && (
            <>
              <AdminSection title="Meta">
                <Field
                  label="Título"
                  value={content.meta.title}
                  onChange={(v) => set(["meta", "title"], v)}
                />
                <TextArea
                  label="Descripción"
                  value={content.meta.description}
                  onChange={(v) => set(["meta", "description"], v)}
                />
                <MediaField
                  label="Icono de pestaña (favicon)"
                  folder="favicon"
                  kind="image"
                  placeholder="/images/favicon.svg o https://…"
                  value={content.meta.favicon || ""}
                  onChange={(v) => set(["meta", "favicon"], v)}
                />
                <Field
                  label="Autor (SEO)"
                  value={content.meta.author || ""}
                  onChange={(v) => set(["meta", "author"], v)}
                />
                <Field
                  label="URL pública del sitio (https://…)"
                  value={content.meta.siteUrl || ""}
                  onChange={(v) => set(["meta", "siteUrl"], v)}
                />
                <Field
                  label="Imagen para compartir (ruta o URL, 1200×630)"
                  value={content.meta.image || ""}
                  onChange={(v) => set(["meta", "image"], v)}
                />
              </AdminSection>
              <AdminSection title="Marca">
                <div className="grid grid-cols-2 gap-3">
                  <Field
                    label="Prefijo"
                    value={content.brand.prefix}
                    onChange={(v) => set(["brand", "prefix"], v)}
                  />
                  <Field
                    label="Medio"
                    value={content.brand.middle}
                    onChange={(v) => set(["brand", "middle"], v)}
                  />
                  <Field
                    label="Sufijo"
                    value={content.brand.suffix}
                    onChange={(v) => set(["brand", "suffix"], v)}
                  />
                  <Field
                    label="Tag"
                    value={content.brand.tag}
                    onChange={(v) => set(["brand", "tag"], v)}
                  />
                </div>
              </AdminSection>
              <MasterDetailList
                title="Navegación"
                icon={Menu}
                items={content.nav}
                onChange={(v) => set(["nav"], v)}
                getItemLabel={(item) => item?.label || "Sin label"}
                createLabel="Añadir"
                createPlaceholder="Label del enlace…"
                emptyMessage="Sin enlaces de navegación. Crea el primero arriba."
                onCreate={(label) => {
                  const created = {
                    id: `nav-${Date.now()}`,
                    href: "#",
                    label,
                    color: theme.nav.base,
                    hoverColor: theme.nav.base,
                  };
                  set(["nav"], [...content.nav, created]);
                  return created;
                }}
                renderItem={(item, _, patch) => (
                  <div className="grid gap-3">
                    <Field
                      label="Label"
                      value={item.label}
                      onChange={(v) => patch({ ...item, label: v })}
                    />
                    <Field
                      label="Href"
                      value={item.href}
                      onChange={(v) => patch({ ...item, href: v })}
                    />
                    <CheckField
                      label="Mostrar como botón"
                      hint="Mismo estilo que los botones del hero (colores: Tema → Inicio → CTA2)."
                      checked={item.button}
                      onChange={(v) => patch({ ...item, button: v })}
                    />
                    {item.button ? (
                      <IconPicker
                        label="Icono del botón"
                        value={item.icon || ""}
                        onChange={(v) => patch({ ...item, icon: v })}
                      />
                    ) : (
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
            </>
          )}

          {tab === "home" && (
            <HomePanel content={content} set={set} />
          )}

          {tab === "about" && (
            <AboutPanel content={content} set={set} />
          )}

          {tab === "projects" && (
            <>
              <AdminSection title="Cabecera">
                <Field
                  label="Título"
                  value={content.projects.title}
                  onChange={(v) => set(["projects", "title"], v)}
                />
                <IconPicker
                  label="Icono"
                  value={content.projects.titleIcon}
                  onChange={(v) => set(["projects", "titleIcon"], v)}
                />
              </AdminSection>
              <MasterDetailList
                title="Proyectos"
                icon={FolderOpen}
                items={content.projects.items}
                onChange={(v) => set(["projects", "items"], v)}
                getItemId={(item, index) => item?.id ?? index}
                getItemLabel={(item) => item?.title || "Sin título"}
                createLabel="Añadir"
                createPlaceholder="Nombre del nuevo proyecto…"
                emptyMessage="Aún no hay proyectos. Crea el primero arriba."
                onCreate={(label) => {
                  const created = {
                    id: `p-${Date.now()}`,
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
                      folder={`projects/${item.id || "misc"}`}
                      images={item.images || []}
                      onChange={(v) => patch({ ...item, images: v })}
                    />
                  </div>
                )}
              />
            </>
          )}

          {tab === "certificates" && (
            <>
              <AdminSection title="Cabecera">
                <Field
                  label="Título"
                  value={content.certificates.title}
                  onChange={(v) => set(["certificates", "title"], v)}
                />
                <IconPicker
                  label="Icono"
                  value={content.certificates.titleIcon}
                  onChange={(v) => set(["certificates", "titleIcon"], v)}
                />
                <TextArea
                  label="Descripción"
                  value={content.certificates.description}
                  onChange={(v) => set(["certificates", "description"], v)}
                />
              </AdminSection>
              <MasterDetailList
                title="Certificados"
                icon={Award}
                items={content.certificates.items}
                onChange={(v) => set(["certificates", "items"], v)}
                getItemId={(item, index) => item?.id ?? index}
                getItemLabel={(item) => item?.title || "Sin título"}
                createLabel="Añadir"
                createPlaceholder="Nombre del certificado…"
                emptyMessage="Aún no hay certificados. Crea el primero arriba."
                onCreate={(label) => {
                  const created = {
                    id: `c-${Date.now()}`,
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
                    <Field
                      label="Título"
                      value={item.title}
                      onChange={(v) => patch({ ...item, title: v })}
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
                    <IconPicker
                      label="Icono"
                      value={item.icon}
                      onChange={(v) => patch({ ...item, icon: v })}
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
            </>
          )}

          {tab === "services" && (
            <ServicesPanel content={content} set={set} />
          )}

          {tab === "contact" && (
            <>
              <AdminSection title="Cabecera">
                <Field
                  label="Título"
                  value={content.contact.title}
                  onChange={(v) => set(["contact", "title"], v)}
                />
                <IconPicker
                  label="Icono"
                  value={content.contact.titleIcon}
                  onChange={(v) => set(["contact", "titleIcon"], v)}
                />
              </AdminSection>

              {/* Mismo bloque que Servicios → Contacto comercial (services.contact) */}
              <AdminSection title="Datos de contacto">
                <div className="grid gap-3">
                  <Field
                    label="Título del panel lateral"
                    value={content.services?.contact?.title || ""}
                    onChange={(v) => set(["services", "contact", "title"], v)}
                  />
                  <IconPicker
                    label="Icono del título"
                    value={content.services?.contact?.titleIcon || "Mail"}
                    onChange={(v) =>
                      set(["services", "contact", "titleIcon"], v)
                    }
                  />
                  <Field
                    label="Correo"
                    value={content.services?.contact?.email || ""}
                    onChange={(v) => set(["services", "contact", "email"], v)}
                  />
                  <IconPicker
                    label="Icono correo"
                    value={content.services?.contact?.emailIcon || "Mail"}
                    onChange={(v) =>
                      set(["services", "contact", "emailIcon"], v)
                    }
                  />
                  <Field
                    label="Teléfono / WhatsApp"
                    value={content.services?.contact?.phone || ""}
                    onChange={(v) => set(["services", "contact", "phone"], v)}
                  />
                  <IconPicker
                    label="Icono teléfono"
                    value={content.services?.contact?.phoneIcon || "MessageCircle"}
                    onChange={(v) =>
                      set(["services", "contact", "phoneIcon"], v)
                    }
                  />
                  <IconPicker
                    label="Icono ubicación"
                    value={content.services?.contact?.locationIcon || "MapPin"}
                    onChange={(v) =>
                      set(["services", "contact", "locationIcon"], v)
                    }
                  />
                  <Field
                    label="Vigencia"
                    value={content.services?.contact?.validity || ""}
                    onChange={(v) =>
                      set(["services", "contact", "validity"], v)
                    }
                  />
                </div>
              </AdminSection>

              <AdminSection title="Campos e iconos">
                <div className="grid gap-3">
                  <IconPicker
                    label="Icono nombre"
                    value={content.contact.fields.nameIcon}
                    onChange={(v) => set(["contact", "fields", "nameIcon"], v)}
                  />
                  <IconPicker
                    label="Icono email"
                    value={content.contact.fields.emailIcon}
                    onChange={(v) => set(["contact", "fields", "emailIcon"], v)}
                  />
                  <IconPicker
                    label="Icono teléfono"
                    value={content.contact.fields.phoneIcon}
                    onChange={(v) => set(["contact", "fields", "phoneIcon"], v)}
                  />
                  <IconPicker
                    label="Icono servicio de interés"
                    value={content.contact.fields.subjectIcon}
                    onChange={(v) =>
                      set(["contact", "fields", "subjectIcon"], v)
                    }
                  />
                  <IconPicker
                    label="Icono plan"
                    value={content.contact.fields.planIcon}
                    onChange={(v) => set(["contact", "fields", "planIcon"], v)}
                  />
                  <IconPicker
                    label="Icono mensaje"
                    value={content.contact.fields.messageIcon}
                    onChange={(v) =>
                      set(["contact", "fields", "messageIcon"], v)
                    }
                  />
                  <IconPicker
                    label="Icono enviar"
                    value={content.contact.fields.submitIcon}
                    onChange={(v) =>
                      set(["contact", "fields", "submitIcon"], v)
                    }
                  />
                  <Field
                    label="Placeholder nombre"
                    value={content.contact.fields.namePlaceholder}
                    onChange={(v) =>
                      set(["contact", "fields", "namePlaceholder"], v)
                    }
                  />
                  <Field
                    label="Placeholder email"
                    value={content.contact.fields.emailPlaceholder}
                    onChange={(v) =>
                      set(["contact", "fields", "emailPlaceholder"], v)
                    }
                  />
                  <Field
                    label="Placeholder teléfono"
                    value={content.contact.fields.phonePlaceholder}
                    onChange={(v) =>
                      set(["contact", "fields", "phonePlaceholder"], v)
                    }
                  />
                  <Field
                    label="Etiqueta servicio de interés (asunto del correo)"
                    value={content.contact.fields.subjectLabel}
                    onChange={(v) =>
                      set(["contact", "fields", "subjectLabel"], v)
                    }
                  />
                  {(
                    [
                      ["planLabel", "Etiqueta plan (solo si el servicio tiene planes)"],
                      ["planNone", "Opción «sin plan decidido»"],
                      ["acceptAllLabel", "Casilla «aceptar todo»"],
                      ["acceptTermsPrefix", "Texto antes de «Términos y Condiciones»"],
                      ["acceptPrivacyPrefix", "Texto antes de «Política de Privacidad»"],
                      ["consentError", "Aviso si falta aceptar"],
                    ] as const
                  ).map(([key, label]) => (
                    <Field
                      key={key}
                      label={label}
                      value={content.contact.fields[key]}
                      onChange={(v) => set(["contact", "fields", key], v)}
                    />
                  ))}
                  <Field
                    label="Placeholder mensaje"
                    value={content.contact.fields.messagePlaceholder}
                    onChange={(v) =>
                      set(["contact", "fields", "messagePlaceholder"], v)
                    }
                  />
                  <Field
                    label="Botón enviar"
                    value={content.contact.fields.submitLabel}
                    onChange={(v) =>
                      set(["contact", "fields", "submitLabel"], v)
                    }
                  />
                  <Field
                    label="Éxito"
                    value={content.contact.successMessage}
                    onChange={(v) => set(["contact", "successMessage"], v)}
                  />
                  <Field
                    label="Error"
                    value={content.contact.errorMessage}
                    onChange={(v) => set(["contact", "errorMessage"], v)}
                  />
                  <Field
                    label="Enviando…"
                    value={content.contact.sendingLabel}
                    onChange={(v) => set(["contact", "sendingLabel"], v)}
                  />
                </div>
              </AdminSection>
            </>
          )}

          {tab === "footer" && (
            <>
              <AdminSection title="Textos">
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
              </AdminSection>
              <MasterDetailList
                title="Redes"
                icon={Share2}
                items={content.footer.socials}
                onChange={(v) => set(["footer", "socials"], v)}
                getItemLabel={(item) => item?.label || "Sin label"}
                createLabel="Añadir"
                createPlaceholder="Label de la red…"
                emptyMessage="Sin redes sociales. Crea la primera arriba."
                onCreate={(label) => {
                  const created = {
                    id: `social-${Date.now()}`,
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
                    <Field
                      label="Label"
                      value={item.label}
                      onChange={(v) => patch({ ...item, label: v })}
                    />
                    <Field
                      label="Href"
                      value={item.href}
                      onChange={(v) => patch({ ...item, href: v })}
                    />
                    <IconPicker
                      label="Icono"
                      value={item.icon}
                      onChange={(v) => patch({ ...item, icon: v })}
                    />
                  </div>
                )}
              />
            </>
          )}
        </ScrollArea>
      </div>

      {/* Toast flotante de estado */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center px-4"
      >
        {toast && (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border shadow-xl text-sm font-medium backdrop-blur-sm ${
              toast.tone === "err"
                ? "border-red-500/40 bg-red-950/90 text-red-200"
                : toast.tone === "ok"
                  ? "border-emerald-500/40 bg-emerald-950/90 text-emerald-100"
                  : "border-cyan-500/40 bg-zinc-900/95 text-cyan-100"
            }`}
          >
            <toast.icon
              aria-hidden="true"
              className={`size-4 shrink-0 ${
                toast.tone === "err"
                  ? "text-red-400"
                  : toast.tone === "ok"
                    ? "text-emerald-400"
                    : "text-cyan-400"
              }`}
            />
            <span>{toast.text}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Cerrar aviso"
              className="ml-1 p-0.5 rounded hover:bg-white/10 text-current/70 hover:text-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
