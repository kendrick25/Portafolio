import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  Info,
  Maximize2,
  Minimize2,
  Save,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useContent } from "../application/useContent";
import { updatePath } from "../application/updatePath";
import { useBodyScrollLock } from "../../shared/presentation/hooks/scroll";
import { useModalFocus } from "../../shared/presentation/hooks/focus";
import { useStoredScroll, useStoredState } from "../../shared/presentation/hooks/storedState";
import { type ListHeader } from "../../shared/presentation/ui/MasterDetailList";
import { ScrollArea } from "../../shared/presentation/ui/ScrollArea";
import { ThemePanel } from "./panels/ThemePanel";
import { HomePanel } from "./panels/HomePanel";
import { LibraryPanel } from "./panels/LibraryPanel";
import { ContactPanel } from "./panels/ContactPanel";
import { SeoPanel } from "./panels/SeoPanel";
import { HeaderPanel } from "./panels/HeaderPanel";
import { ProjectsPanel } from "./panels/ProjectsPanel";
import { CertificatesPanel } from "./panels/CertificatesPanel";
import { FooterPanel } from "./panels/FooterPanel";
import { AboutPanel } from "./panels/AboutPanel";
import { ServicesPanel } from "./panels/ServicesPanel";
import { ResumePanel } from "./panels/ResumePanel";
import { SectionsColumn, SectionsDropdown, VisibilityButton, isPanelTab, type PanelTab } from "./organisms/SectionsNav";
import { libraryApi } from "../infrastructure/libraryApi";
import { tidyLibrary } from "../application/tidyLibrary";
import { isSectionHidden, PAGE_SECTIONS, withNav } from "../domain/pageSections";
import type { NavLink } from "../domain/types";
import type { ContentPath } from "./contentProps";
import type { ContentStatus } from "../application";
import type { Theme } from "../../shared/application/theme/defaultTheme";
import { askConfirm } from "../../shared/presentation/ui/confirm";
import { ConfirmDialog } from "../../shared/presentation/ui/ConfirmDialog";
import { Toast } from "../../shared/presentation/ui/Toast";
import { useToast, type ToastTone } from "../../shared/presentation/ui/useToast";
import type { LucideIcon } from "lucide-react";

const toolbarBtn =
  "w-8 h-8 grid place-items-center rounded text-gray-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 shrink-0";

const TOAST_META: Partial<Record<ContentStatus, { text: string; tone: ToastTone; icon: LucideIcon }>> = {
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

/** `notice`: franja a todo el ancho, encima del panel */
export function AdminPanel({ onClose, notice }: { onClose: () => void; notice?: ReactNode }) {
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
  const [tab, setTab] = useStoredState<PanelTab>("admin-tab", "home", isPanelTab);
  const [expanded, setExpanded] = useStoredState("admin-expanded", false);
  const editorRef = useRef<HTMLElement>(null);
  useStoredScroll(editorRef, "admin-scroll", tab);
  const { toast, show: showToast, hide: hideToast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (path: ContentPath, value: unknown) =>
    updateContent((prev) => updatePath(prev, path, value));

  /** Las secciones de la página siguen el orden de sus enlaces */
  const setNav = (nav: NavLink[]) => updateContent((prev) => withNav(prev, nav));

  /** Último contenido: «Guardar» espera a que se muevan los archivos y no debe pisar lo escrito entretanto */
  const latest = useRef(content);
  const saving = useRef(false);
  /** Por qué no se ordenaron los archivos en el último guardado */
  const tidyProblem = useRef("");
  useLayoutEffect(() => {
    latest.current = content;
  });

  /** Guarda y, de paso, deja cada archivo en la carpeta de su proyecto (p. ej. tras cambiar un título) */
  const save = async () => {
    if (saving.current) return;
    saving.current = true;
    tidyProblem.current = "";
    try {
      // Si ha movido algo, el contenido ya queda guardado
      if (await tidyLibrary(libraryApi, () => latest.current, commitContent)) return;
    } catch (err) {
      tidyProblem.current = (err as Error).message;
    } finally {
      saving.current = false;
    }
    await saveToDisk();
  };

  const restore = async () => {
    const accepted = await askConfirm({
      title: "¿Restaurar el contenido?",
      message: "Vuelve a lo último guardado en disco. Se pierden los cambios sin guardar.",
      confirmLabel: "Restaurar",
      tone: "danger",
    });
    if (accepted) resetContent();
  };

  const setTheme = (path: ContentPath, value: string) => set(["theme", ...path], value);

  /** Reemplaza el tema completo (presets / temas guardados) */
  const applyFullTheme = (nextTheme: Theme) => set(["theme"], nextTheme);

  useEffect(() => {
    if (!status || status === "idle") return;
    const meta = TOAST_META[status];
    if (!meta) return;
    if (status === "saved" && tidyProblem.current) {
      showToast(`Guardado, pero no se ordenaron los archivos: ${tidyProblem.current}`, "err", {
        icon: AlertCircle,
        duration: 8000,
      });
      tidyProblem.current = "";
      return;
    }
    // «Guardando…» sigue hasta que llega el resultado; el resto se cierra solo
    showToast(meta.text, meta.tone, {
      icon: meta.icon,
      duration: status === "saving" ? 0 : 2800,
    });
  }, [status, lastSavedAt, showToast]);

  // Bloquea el scroll de la página de fondo mientras el panel está abierto
  useBodyScrollLock();
  const dialogRef = useRef<HTMLDivElement>(null);
  useModalFocus(dialogRef, true, onClose);

  const navProps = { content, updateContent, tab, onSelect: setTab };

  /** Barra del editor abierto: las secciones de la página llevan ahí su «Visible / Oculta» */
  const section = PAGE_SECTIONS.find((id) => id === tab);
  const listHeader: ListHeader | undefined = section && {
    action: <VisibilityButton content={content} updateContent={updateContent} id={section} withText />,
    note: isSectionHidden(content, section)
      ? "No sale en la página, ni tampoco los enlaces y botones que llevan a ella."
      : null,
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Panel de administración local"
      className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex flex-col"
      onWheel={(e) => {
        // No dejar que la rueda scrollee el fondo (solo el panel interno)
        if (e.target === e.currentTarget) e.preventDefault();
      }}
      onTouchMove={(e) => {
        if (e.target === e.currentTarget) e.preventDefault();
      }}
    >
      {notice}
      <div
        className={`ml-auto min-h-0 flex-1 bg-zinc-950 border-l border-white/10 flex flex-col shadow-2xl ${
          expanded ? "w-full max-w-none" : "w-full max-w-5xl"
        }`}
      >
        <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10 bg-zinc-900/80">
          <div className="flex items-center gap-2 min-w-0">
            <SlidersHorizontal
              aria-hidden="true"
              className="size-4 text-cyan-400 shrink-0"
            />
            <div className="min-w-0">
              <h2 className="font-semibold text-sm text-white">Panel local</h2>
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
              onClick={save}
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
              onClick={restore}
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

        <SectionsDropdown {...navProps} />

        <div className="flex min-h-0 flex-1">
          <SectionsColumn {...navProps} />
          {/* key: al cambiar de sección se abre desde arriba */}
          <ScrollArea key={tab} scrollRef={editorRef} outerClassName="min-w-0 flex-1 pr-(--sb-edge)" className="p-4 pr-2 space-y-4">
            {tab === "library" && (
              <LibraryPanel
                content={content}
                updateContent={updateContent}
                commitContent={commitContent}
                onOpenTab={(id) => setTab(id as PanelTab)}
              />
            )}

            {tab === "resume" && <ResumePanel content={content} commitContent={commitContent} />}

            {tab === "theme" && (
              <ThemePanel
                content={content}
                set={set}
                theme={theme}
                setTheme={setTheme}
                applyFullTheme={applyFullTheme}
              />
            )}

            {tab === "seo" && <SeoPanel content={content} set={set} />}

            {tab === "header" && <HeaderPanel content={content} set={set} setNav={setNav} theme={theme} />}

            {tab === "home" && (
              <HomePanel content={content} set={set} />
            )}

            {tab === "about" && (
              <AboutPanel content={content} set={set} header={listHeader} />
            )}

            {tab === "projects" && <ProjectsPanel content={content} set={set} header={listHeader} />}

            {tab === "certificates" && <CertificatesPanel content={content} set={set} header={listHeader} />}

            {tab === "services" && (
              <ServicesPanel content={content} set={set} header={listHeader} />
            )}

            {tab === "contact" && (
              <ContactPanel content={content} set={set} header={listHeader} />
            )}

            {tab === "footer" && <FooterPanel content={content} set={set} />}
          </ScrollArea>
        </div>
      </div>

      {/* Aviso flotante de estado */}
      <Toast toast={toast} onClose={hideToast} />
      <ConfirmDialog />
    </div>
  );
}
