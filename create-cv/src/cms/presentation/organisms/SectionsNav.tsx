// Navegación del panel como lista de secciones (port del editor de páginas de MICRO-APP):
// las de la página se ordenan (asa, flechas) y se ocultan (ojo); los ajustes globales van aparte.
// En pantallas estrechas la lista se despliega desde un selector con anterior / siguiente.
import { useEffect, useRef, useState } from "react";
import {
  Award,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsLeft,
  ChevronsRight,
  Eye,
  EyeOff,
  FileUser,
  FolderOpen,
  Home,
  Images,
  Layers,
  Mail,
  Palette,
  PanelBottom,
  PanelTop,
  SearchCheck,
  UserRound,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useStoredState } from "../../../shared/presentation/hooks/storedState";
import {
  isSectionHidden,
  sectionOrder,
  withSectionHidden,
  withSectionOrder,
  type PageSectionId,
} from "../../domain/pageSections";
import type { Content } from "../../domain/types";
import type { ContentContextValue } from "../../application";
import { ScrollArea } from "../../../shared/presentation/ui/ScrollArea";
import { DragHandle } from "../atoms/DragHandle";
import { useReorder } from "../hooks/useReorder";

const ITEMS = {
  header: { label: "Header", icon: PanelTop },
  home: { label: "Hero", icon: Home },
  about: { label: "Acerca", icon: UserRound },
  projects: { label: "Proyectos", icon: FolderOpen },
  certificates: { label: "Certificados", icon: Award },
  services: { label: "Servicios", icon: Wrench },
  contact: { label: "Contacto", icon: Mail },
  footer: { label: "Footer", icon: PanelBottom },
  theme: { label: "Tema", icon: Palette },
  seo: { label: "SEO", icon: SearchCheck },
  resume: { label: "Currículum", icon: FileUser },
  library: { label: "Biblioteca", icon: Images },
} satisfies Record<string, { label: string; icon: LucideIcon }>;

export type PanelTab = keyof typeof ITEMS;
export const isPanelTab = (value: unknown): value is PanelTab => typeof value === "string" && Object.hasOwn(ITEMS, value);

const GLOBALS: PanelTab[] = ["theme", "resume", "library"];

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400";
const smallBtn = `grid place-items-center rounded hover:bg-white/10 disabled:pointer-events-none disabled:opacity-25 ${focusRing}`;
const smallBtnColor = "text-gray-400 hover:text-white";
const groupTitle = "px-2 pb-1 text-[11px] font-semibold text-gray-400";

const rowCls = (active: boolean) =>
  `rounded-lg border transition-colors ${
    active
      ? "border-cyan-400/60 bg-cyan-500/10 text-white"
      : "border-transparent text-gray-300 hover:border-white/10 hover:bg-white/5 hover:text-white"
  }`;

interface NavProps {
  content: Content;
  updateContent: ContentContextValue["updateContent"];
  tab: PanelTab;
  onSelect: (tab: PanelTab) => void;
}

function ItemIcon({ id, active }: { id: PanelTab; active: boolean }) {
  const Icon = ITEMS[id].icon;
  return (
    <span
      className={`grid size-7 shrink-0 place-items-center rounded-md ${
        active ? "bg-cyan-500 text-zinc-950" : "bg-white/10 text-gray-300"
      }`}
    >
      <Icon aria-hidden="true" className="size-3.5" />
    </span>
  );
}

/** Ojo de una sección. `withText`: botón «Visible / Oculta» para la barra de su editor */
export function VisibilityButton({
  content,
  updateContent,
  id,
  withText = false,
}: Pick<NavProps, "content" | "updateContent"> & { id: PageSectionId; withText?: boolean }) {
  const hidden = isSectionHidden(content, id);
  const Icon = hidden ? EyeOff : Eye;
  const action = `${hidden ? "Mostrar" : "Ocultar"} ${ITEMS[id].label}`;
  return (
    <button
      type="button"
      onClick={() => updateContent((prev) => withSectionHidden(prev, id, !hidden))}
      title={hidden ? "Oculta en la página. Clic para mostrarla" : "Visible en la página. Clic para ocultarla"}
      aria-label={action}
      className={
        withText
          ? `inline-flex min-h-9 items-center gap-2 rounded-lg border px-3 text-xs font-semibold transition-colors ${focusRing} ${
              hidden
                ? "border-white/15 text-gray-300 hover:bg-white/10"
                : "border-emerald-400/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
            }`
          : `${smallBtn} size-8 ${hidden ? smallBtnColor : "text-emerald-400 hover:text-emerald-300"}`
      }
    >
      <Icon aria-hidden="true" className="size-4" />
      {withText ? (hidden ? "Oculta" : "Visible") : null}
    </button>
  );
}

/** Lista completa. `compact`: solo iconos (columna contraída) */
function SectionList({ content, updateContent, tab, onSelect, compact = false }: NavProps & { compact?: boolean }) {
  const order = sectionOrder(content);
  const reorder = useReorder(order, (next) => updateContent((prev) => withSectionOrder(prev, next)));

  const selectButton = (id: PanelTab, note?: string) => (
    <button
      type="button"
      onClick={() => onSelect(id)}
      aria-current={tab === id ? "true" : undefined}
      aria-label={compact ? ITEMS[id].label : undefined}
      title={compact ? ITEMS[id].label : undefined}
      className={`flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-lg text-left ${
        compact ? "justify-center" : "px-1.5"
      } ${focusRing}`}
    >
      <ItemIcon id={id} active={tab === id} />
      {compact ? null : <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{ITEMS[id].label}</span>}
      {note && !compact ? <span className="pr-1.5 text-[11px] text-gray-500">{note}</span> : null}
    </button>
  );

  /** Fila sin orden ni visibilidad; `pl-6` la alinea con las que llevan asa */
  const plainRow = (id: PanelTab, note?: string) => (
    <li key={id} className={`flex ${compact || !note ? "" : "pl-6"} ${rowCls(tab === id)}`}>
      {selectButton(id, note)}
    </li>
  );

  return (
    <>
      <ul className="mb-3 border-b border-white/10 pb-3">{plainRow("seo")}</ul>
      {compact ? null : <h3 className={groupTitle}>En la página</h3>}
      <ul className="space-y-1">
        {plainRow("header", "Fijo")}
        {plainRow("home", "Fijo")}
        {order.map((id, index) => {
          const { label } = ITEMS[id];
          const dimmed = isSectionHidden(content, id) ? "opacity-55" : "";
          if (compact) {
            return (
              <li key={id} className={`flex ${rowCls(tab === id)} ${dimmed}`}>
                {selectButton(id)}
              </li>
            );
          }
          return (
            <li
              key={id}
              {...reorder.rowProps(index)}
              className={`flex items-center pr-1 ${rowCls(tab === id)} ${reorder.rowClass(index)}`}
            >
              <DragHandle {...reorder.handleProps(index, label)} />
              <div className={`flex min-w-0 flex-1 ${dimmed}`}>{selectButton(id)}</div>
              <VisibilityButton content={content} updateContent={updateContent} id={id} />
              <div className="flex flex-col">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => reorder.move(index, index - 1)}
                  title="Subir"
                  aria-label={`Subir ${label}`}
                  className={`${smallBtn} ${smallBtnColor} h-4.5 w-6`}
                >
                  <ChevronUp aria-hidden="true" className="size-3.5" />
                </button>
                <button
                  type="button"
                  disabled={index === order.length - 1}
                  onClick={() => reorder.move(index, index + 1)}
                  title="Bajar"
                  aria-label={`Bajar ${label}`}
                  className={`${smallBtn} ${smallBtnColor} h-4.5 w-6`}
                >
                  <ChevronDown aria-hidden="true" className="size-3.5" />
                </button>
              </div>
            </li>
          );
        })}
        {plainRow("footer", "Fijo")}
      </ul>
      <div className="mt-3 border-t border-white/10 pt-3">
        {compact ? null : <h3 className={groupTitle}>Todo el sitio</h3>}
        <ul className="space-y-1">{GLOBALS.map((id) => plainRow(id))}</ul>
      </div>
    </>
  );
}

/** Pantallas anchas: columna a la izquierda del editor, contraíble a iconos */
export function SectionsColumn(props: NavProps) {
  const [compact, setCompact] = useStoredState("admin-compact", false);
  const label = compact ? "Expandir lista de secciones" : "Contraer lista de secciones";
  return (
    <nav
      aria-label="Secciones del panel"
      className={`hidden shrink-0 flex-col border-r border-white/10 md:flex ${compact ? "w-17" : "w-68"}`}
    >
      <div className={`flex items-center px-3 pt-3 pb-2 ${compact ? "justify-center" : "justify-between"}`}>
        {compact ? null : (
          <h2 className="flex items-center gap-2 px-1 text-[13px] font-semibold text-gray-200">
            <Layers aria-hidden="true" className="size-4 text-cyan-400" />
            Secciones
          </h2>
        )}
        <button
          type="button"
          onClick={() => setCompact((v) => !v)}
          title={label}
          aria-label={label}
          aria-expanded={!compact}
          className={`${smallBtn} ${smallBtnColor} size-8`}
        >
          {compact ? <ChevronsRight aria-hidden="true" className="size-4" /> : <ChevronsLeft aria-hidden="true" className="size-4" />}
        </button>
      </div>
      <ScrollArea outerClassName="min-h-0 flex-1" className="px-2 pt-1 pb-4">
        <SectionList {...props} compact={compact} />
      </ScrollArea>
    </nav>
  );
}

/** Pantallas estrechas: sección actual, anterior / siguiente y la lista al desplegar */
export function SectionsDropdown(props: NavProps) {
  const { content, tab, onSelect } = props;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    // En captura: cierra solo la lista, no el panel, esté donde esté el foco
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  const all: PanelTab[] = ["seo", "header", "home", ...sectionOrder(content), "footer", ...GLOBALS];
  const index = all.indexOf(tab);
  const step = (delta: number) => {
    const next = all[index + delta];
    if (next) onSelect(next);
  };

  return (
    <nav
      ref={rootRef}
      aria-label="Secciones del panel"
      className="relative z-20 shrink-0 border-b border-white/10 p-2 md:hidden"
    >
      <div className="flex items-center gap-1">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className={`flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 text-left hover:bg-white/5 ${focusRing}`}
        >
          <ItemIcon id={tab} active />
          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-white">{ITEMS[tab].label}</span>
          <ChevronDown
            aria-hidden="true"
            className={`size-4 shrink-0 text-gray-400 transition-transform duration-150 ${open ? "rotate-180" : ""}`}
          />
        </button>
        <button type="button" disabled={index <= 0} onClick={() => step(-1)} aria-label="Sección anterior" className={`${smallBtn} ${smallBtnColor} size-11`}>
          <ChevronLeft aria-hidden="true" className="size-4" />
        </button>
        <button
          type="button"
          disabled={index === all.length - 1}
          onClick={() => step(1)}
          aria-label="Sección siguiente"
          className={`${smallBtn} ${smallBtnColor} size-11`}
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </button>
      </div>
      {open ? (
        <ScrollArea
          outerClassName="absolute! inset-x-2 top-full mt-1 max-h-[70vh] rounded-xl border border-white/15 bg-zinc-900 shadow-2xl"
          className="p-2"
        >
          <SectionList
            {...props}
            onSelect={(id) => {
              onSelect(id);
              setOpen(false);
            }}
          />
        </ScrollArea>
      ) : null}
    </nav>
  );
}
