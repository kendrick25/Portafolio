// Biblioteca de medios: imágenes y vídeos de public/images, dónde se usa cada uno,
// renombrar, texto alternativo, quitar referencias y eliminar archivos sin uso (uno o varios).
import { useCallback, useEffect, useMemo, useState, type MouseEvent, type ReactNode } from "react";
import {
  AlertTriangle,
  Check,
  ListChecks,
  ExternalLink,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Loader2,
  Pencil,
  RefreshCw,
  Replace,
  Search,
  Trash2,
  Unlink,
  X,
} from "lucide-react";
import { adminFetch } from "../infrastructure/adminApi";
import {
  LIBRARY_PREFIX,
  describeRef,
  findImageRefs,
  groupRefsBySrc,
  refTab,
  removeRefs,
  replaceRef,
  replaceSrc,
  setAltForSrc,
  type ImageRef,
} from "../domain/mediaLibrary";
import type { Content } from "../domain/types";
import type { ContentContextValue } from "../application";

/** Archivo de la biblioteca (GET /__admin/images?details=1) */
interface LibraryFile {
  src: string;
  size: number;
}

/** Lo que el panel necesita del contexto del contenido */
type ContentAccess = Pick<ContentContextValue, "content" | "updateContent" | "commitContent"> & {
  /** Abre la pestaña del panel que edita una sección */
  onOpenTab: (tab: string) => void;
};

type LibraryFilter = "all" | "used" | "unused" | "video";
import { MediaPicker, MediaThumb } from "./MediaPicker";
import { AdminSection } from "./fields";
import { inputCls } from "../../shared/presentation/ui/formStyles";
import { isDocumentSrc, isVideoSrc } from "../../shared/application/media";

const FILTERS: { id: LibraryFilter; label: string }[] = [
  { id: "all", label: "Todas" },
  { id: "used", label: "En uso" },
  { id: "unused", label: "Sin uso" },
  { id: "video", label: "Vídeos" },
];

const btn =
  "inline-flex items-center gap-1.5 text-xs px-2.5 py-2 rounded border min-h-9 transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400";
const btnNeutral = `${btn} border-white/10 bg-white/5 text-gray-200 enabled:hover:border-cyan-400/50 enabled:hover:text-cyan-200`;
const btnDanger = `${btn} border-white/10 bg-white/5 text-gray-300 enabled:hover:border-red-400/50 enabled:hover:text-red-300`;

const fileName = (src: string) => src.split("/").pop() ?? "";
const folderOf = (src: string) => src.slice(LIBRARY_PREFIX.length).split("/").slice(0, -1).join("/") || "(raíz)";
const splitExt = (name: string): [string, string] => {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
};
const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

async function readJson<T = Record<string, unknown>>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data;
}

/** Texto alternativo común a todos los usos con alt, o null si difieren */
function commonAlt(refs: ImageRef[]): string | null {
  const alts = [...new Set(refs.filter((r) => r.kind === "object").map((r) => r.alt))];
  return alts.length <= 1 ? (alts[0] ?? "") : null;
}

function UsageRow({
  label,
  detail,
  onOpen,
  children,
}: {
  label: string;
  detail?: string | null;
  onOpen?: (() => void) | null;
  children: ReactNode;
}) {
  return (
    <li className="flex flex-wrap items-center gap-2 rounded-lg border border-white/10 bg-black/20 px-3 py-2">
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-gray-100">{label}</p>
        {detail ? <p className="truncate text-[11px] text-gray-500">{detail}</p> : null}
      </div>
      {onOpen ? (
        <button type="button" onClick={onOpen} className={btnNeutral} title="Abrir la pestaña donde se edita">
          <ExternalLink aria-hidden="true" className="size-3.5" />
          Abrir
        </button>
      ) : null}
      {children}
    </li>
  );
}

function FileDetail({
  file,
  refs,
  content,
  updateContent,
  commitContent,
  onRenamed,
  onDeleted,
  onOpenTab,
}: ContentAccess & {
  file: LibraryFile;
  refs: ImageRef[];
  onRenamed: (url: string) => void;
  onDeleted: () => void;
}) {
  const [base, ext] = splitExt(fileName(file.src));
  const [name, setName] = useState(base);
  const [busy, setBusy] = useState<"rename" | "delete" | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    setName(base);
    setError("");
  }, [file.src, base]);

  const altRefs = refs.filter((r) => r.kind === "object");
  const alt = commonAlt(refs);

  const rename = async () => {
    const message = refs.length
      ? `Se renombrará el archivo y se actualizarán ${refs.length} referencia(s). El contenido se guardará en disco ahora (incluidos otros cambios pendientes). ¿Continuar?`
      : "¿Renombrar el archivo?";
    if (!confirm(message)) return;
    setBusy("rename");
    setError("");
    try {
      const { url } = await readJson<{ url: string }>(
        await adminFetch("/__admin/images/rename", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ src: file.src, name }),
        })
      );
      if (url !== file.src && refs.length) {
        const saved = await commitContent(replaceSrc(content, file.src, url));
        if (!saved) setError("Archivo renombrado, pero no se pudo guardar el contenido: pulsa Guardar.");
      }
      onRenamed(url);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!confirm(`¿Eliminar definitivamente ${fileName(file.src)} del disco?`)) return;
    setBusy("delete");
    setError("");
    try {
      await readJson(
        await adminFetch(`/__admin/images?src=${encodeURIComponent(file.src)}`, { method: "DELETE" })
      );
      onDeleted();
    } catch (err) {
      setError((err as Error).message);
      setBusy(null);
    }
  };

  const unchanged = name.trim() === base || !name.trim();

  return (
    <AdminSection title="Detalle">
      <div className="overflow-hidden rounded-lg border border-white/10 bg-[repeating-conic-gradient(#1f1f23_0_25%,#16161a_0_50%)] bg-[length:16px_16px]">
        {isDocumentSrc(file.src) ? (
          <a
            href={file.src}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-2 py-8 text-sm text-gray-200 hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <FileText aria-hidden="true" className="size-12 text-red-300" />
            <span className="inline-flex items-center gap-1">
              Abrir PDF <ExternalLink aria-hidden="true" className="size-3.5" />
            </span>
          </a>
        ) : isVideoSrc(file.src) ? (
          <video
            key={file.src}
            src={file.src}
            controls
            playsInline
            preload="metadata"
            aria-label={`Vista previa de ${fileName(file.src)}`}
            className="mx-auto block max-h-56 w-full bg-black"
          />
        ) : (
          <img src={file.src} alt="" className="mx-auto block max-h-56 w-auto object-contain" />
        )}
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
        <dt className="text-gray-500">Ruta</dt>
        <dd className="break-all font-mono text-[11px] text-gray-300">{file.src}</dd>
        <dt className="text-gray-500">Tamaño</dt>
        <dd className="text-gray-300">{formatSize(file.size)}</dd>
      </dl>

      <div className="space-y-1.5">
        <label htmlFor="library-name" className="block text-xs font-medium text-gray-400">
          Nombre del archivo
        </label>
        <div className="flex gap-2">
          <div className="flex min-w-0 flex-1 items-center rounded border border-white/10 bg-white/5 focus-within:border-blue-500/50">
            <input
              id="library-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !unchanged) rename();
              }}
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-white focus:outline-none"
              spellCheck={false}
            />
            <span className="pr-3 font-mono text-xs text-gray-500">{ext}</span>
          </div>
          <button type="button" onClick={rename} disabled={unchanged || busy !== null} className={btnNeutral}>
            {busy === "rename" ? (
              <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
            ) : (
              <Pencil aria-hidden="true" className="size-3.5 text-cyan-400" />
            )}
            Renombrar
          </button>
        </div>
        <p className="text-[11px] text-gray-500">
          Letras, números, «-» y «_». Las referencias se actualizan solas.
        </p>
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-gray-400">Texto alternativo</span>
        <input
          value={alt ?? ""}
          onChange={(e) => updateContent((prev: Content) => setAltForSrc(prev, file.src, e.target.value))}
          disabled={!altRefs.length}
          placeholder={
            !altRefs.length
              ? "Sin usos con texto alternativo"
              : alt === null
                ? "Distinto en cada uso: escribe para unificarlo"
                : isVideoSrc(file.src)
                  ? "Describe el vídeo"
                  : "Describe la imagen"
          }
          className={`${inputCls} disabled:opacity-50`}
        />
        <span className="block text-[11px] text-gray-500">
          {altRefs.length
            ? `Se aplica a ${altRefs.length} uso(s). Pulsa Guardar para conservarlo.`
            : "El favicon y el fondo del hero son decorativos y no llevan texto alternativo."}
        </span>
      </label>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs font-medium text-gray-400">Dónde se usa ({refs.length})</h4>
          {refs.length > 1 ? (
            <button
              type="button"
              onClick={() => {
                if (confirm(`¿Quitar la imagen de sus ${refs.length} usos?`)) {
                  updateContent((prev) => removeRefs(prev, findImageRefs(prev).filter((r) => r.src === file.src)));
                }
              }}
              className={btnDanger}
            >
              <Unlink aria-hidden="true" className="size-3.5" />
              Quitar todas
            </button>
          ) : null}
        </div>
        {refs.length ? (
          <ul className="space-y-1.5">
            {refs.map((ref) => {
              const tab = refTab(ref);
              return (
                <UsageRow
                  key={ref.path.join(".")}
                  label={describeRef(content, ref)}
                  detail={ref.kind === "object" ? `Alt: ${ref.alt || "—"}` : null}
                  onOpen={tab ? () => onOpenTab(tab) : null}
                >
                  <button
                    type="button"
                    onClick={() => updateContent((prev) => removeRefs(prev, [ref]))}
                    className={btnDanger}
                  >
                    <Unlink aria-hidden="true" className="size-3.5" />
                    Quitar
                  </button>
                </UsageRow>
              );
            })}
          </ul>
        ) : (
          <p className="text-xs text-gray-500">No se usa en ningún sitio.</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
        <button type="button" onClick={remove} disabled={refs.length > 0 || busy !== null} className={btnDanger}>
          {busy === "delete" ? (
            <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
          ) : (
            <Trash2 aria-hidden="true" className="size-3.5" />
          )}
          Eliminar archivo
        </button>
        {refs.length > 0 ? (
          <span className="text-[11px] text-gray-500">Quita antes sus usos para poder eliminarlo.</span>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-xs text-red-400">
          {error}
        </p>
      ) : null}
    </AdminSection>
  );
}

export function LibraryPanel({ content, updateContent, commitContent, onOpenTab }: ContentAccess) {
  /** null = cargando */
  const [files, setFiles] = useState<LibraryFile[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<LibraryFilter>("all");
  const [selected, setSelected] = useState<string | null>(null);
  /** Referencia rota a reemplazar */
  const [replacing, setReplacing] = useState<ImageRef | null>(null);
  /** Selección múltiple para eliminar varios archivos sin uso a la vez */
  const [selecting, setSelecting] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  /** Último archivo marcado: Mayús + clic marca el rango hasta él */
  const [anchor, setAnchor] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkMessage, setBulkMessage] = useState<{ tone: "ok" | "err"; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      setFiles(await readJson<LibraryFile[]>(await adminFetch("/__admin/images?details=1")));
    } catch (err) {
      setLoadError(`${(err as Error).message} (¿está corriendo npm run dev?)`);
      setFiles([]);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const refs = useMemo(() => findImageRefs(content), [content]);
  const bySrc = useMemo(() => groupRefsBySrc(refs), [refs]);
  const broken = useMemo(() => {
    if (!files) return [];
    const existing = new Set(files.map((f) => f.src));
    return refs.filter((r) => r.src.startsWith(LIBRARY_PREFIX) && !existing.has(r.src));
  }, [files, refs]);

  const visible = (files || []).filter((f) => {
    const used = bySrc.has(f.src);
    if (filter === "used" && !used) return false;
    if (filter === "unused" && used) return false;
    if (filter === "video" && !isVideoSrc(f.src)) return false;
    return !query || f.src.toLowerCase().includes(query.trim().toLowerCase());
  });
  const current = files?.find((f) => f.src === selected) ?? null;
  const unusedCount = (files || []).filter((f) => !bySrc.has(f.src)).length;

  // Solo cuentan los marcados que siguen existiendo y sin uso (un uso nuevo los desmarca)
  const pickedFiles = (files || []).filter((f) => picked.has(f.src) && !bySrc.has(f.src));
  const visibleUnused = visible.filter((f) => !bySrc.has(f.src));
  const allVisiblePicked = visibleUnused.length > 0 && visibleUnused.every((f) => picked.has(f.src));

  const startSelecting = () => {
    setSelecting(true);
    setSelected(null);
    setBulkMessage(null);
  };
  const stopSelecting = () => {
    setSelecting(false);
    setPicked(new Set());
    setAnchor(null);
  };

  const togglePick = (src: string, e: MouseEvent) => {
    setBulkMessage(null);
    setPicked((prev) => {
      const next = new Set(prev);
      const from = anchor ? visibleUnused.findIndex((f) => f.src === anchor) : -1;
      const to = visibleUnused.findIndex((f) => f.src === src);
      if (e.shiftKey && from >= 0 && to >= 0) {
        // Rango: todos los visibles sin uso entre el anterior y este quedan marcados
        const [a, b] = from < to ? [from, to] : [to, from];
        visibleUnused.slice(a, b + 1).forEach((f) => next.add(f.src));
      } else if (next.has(src)) {
        next.delete(src);
      } else {
        next.add(src);
      }
      return next;
    });
    setAnchor(src);
  };

  const toggleAllVisible = () => {
    setBulkMessage(null);
    setPicked((prev) => {
      const next = new Set(prev);
      visibleUnused.forEach((f) => (allVisiblePicked ? next.delete(f.src) : next.add(f.src)));
      return next;
    });
  };

  const removePicked = async () => {
    const targets = pickedFiles;
    if (!targets.length) return;
    const total = formatSize(targets.reduce((sum, f) => sum + f.size, 0));
    if (!confirm(`¿Eliminar definitivamente ${targets.length} archivo(s) del disco (${total})? No se puede deshacer.`)) return;
    setBulkBusy(true);
    setBulkMessage(null);
    const failed: string[] = [];
    // De uno en uno: un fallo no detiene el resto y se informa al final
    for (const file of targets) {
      try {
        await readJson(await adminFetch(`/__admin/images?src=${encodeURIComponent(file.src)}`, { method: "DELETE" }));
      } catch {
        failed.push(fileName(file.src));
      }
    }
    const deleted = targets.length - failed.length;
    setPicked(new Set(failed.length ? targets.filter((f) => failed.includes(fileName(f.src))).map((f) => f.src) : []));
    setBulkMessage(
      failed.length
        ? { tone: "err", text: `Eliminados ${deleted} de ${targets.length}. No se pudieron eliminar: ${failed.join(", ")}` }
        : { tone: "ok", text: `${deleted} archivo(s) eliminado(s).` }
    );
    setBulkBusy(false);
    await load();
  };

  return (
    <div className="space-y-4">
      <AdminSection title="Biblioteca de imágenes y vídeos">
        <p className="text-xs text-gray-500">
          Archivos de <code className="text-gray-400">public/images</code>. Elige uno para
          renombrarlo, editar su texto alternativo, ver dónde se usa o quitarlo.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-48 flex-1">
            <span className="sr-only">Buscar archivo</span>
            <Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre o carpeta"
              className={`${inputCls} pl-9`}
            />
          </label>
          <div role="group" aria-label="Filtrar" className="inline-flex gap-0.5 rounded-lg border border-white/10 bg-black/30 p-0.5">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={`min-h-8 rounded-md px-2.5 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                  filter === f.id ? "bg-cyan-500/20 text-cyan-200" : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {f.label}
                {f.id === "unused" && unusedCount ? ` (${unusedCount})` : ""}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={selecting ? stopSelecting : startSelecting}
            aria-pressed={selecting}
            className={`${btnNeutral} ${selecting ? "border-cyan-400/60 text-cyan-200" : ""}`}
            title="Marcar varios archivos sin uso para eliminarlos a la vez"
          >
            <ListChecks aria-hidden="true" className="size-3.5 text-cyan-400" />
            Seleccionar
          </button>
          <button type="button" onClick={load} className={btnNeutral} aria-label="Recargar la biblioteca" title="Recargar">
            <RefreshCw aria-hidden="true" className="size-3.5" />
          </button>
        </div>
        {selecting ? (
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-cyan-400/30 bg-cyan-500/[0.06] px-3 py-2">
            <span className="text-xs font-semibold text-cyan-100" aria-live="polite">
              {pickedFiles.length} seleccionado(s)
              {pickedFiles.length
                ? ` · ${formatSize(pickedFiles.reduce((sum, f) => sum + f.size, 0))}`
                : ""}
            </span>
            <span className="text-[11px] text-gray-500">
              Solo archivos sin uso · Mayús + clic marca un rango
            </span>
            <div className="ml-auto flex flex-wrap gap-2">
              <button type="button" onClick={toggleAllVisible} disabled={!visibleUnused.length || bulkBusy} className={btnNeutral}>
                <Check aria-hidden="true" className="size-3.5 text-cyan-400" />
                {allVisiblePicked ? "Desmarcar los visibles" : `Marcar los visibles sin uso (${visibleUnused.length})`}
              </button>
              <button type="button" onClick={removePicked} disabled={!pickedFiles.length || bulkBusy} className={btnDanger}>
                {bulkBusy ? (
                  <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
                ) : (
                  <Trash2 aria-hidden="true" className="size-3.5" />
                )}
                Eliminar ({pickedFiles.length})
              </button>
              <button type="button" onClick={stopSelecting} disabled={bulkBusy} className={btnNeutral}>
                <X aria-hidden="true" className="size-3.5" />
                Cancelar
              </button>
            </div>
          </div>
        ) : null}
        {bulkMessage ? (
          <p role={bulkMessage.tone === "err" ? "alert" : "status"} className={`text-xs ${bulkMessage.tone === "err" ? "text-red-400" : "text-emerald-400"}`}>
            {bulkMessage.text}
          </p>
        ) : null}
        {loadError ? (
          <p role="alert" className="text-xs text-red-400">
            {loadError}
          </p>
        ) : null}
      </AdminSection>

      {broken.length ? (
        <AdminSection title={`Referencias rotas (${broken.length})`}>
          <p className="flex items-start gap-2 text-xs text-amber-300/90">
            <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            Apuntan a archivos que no existen: en la web se verían vacías. Reemplázalas o quítalas.
          </p>
          <ul className="space-y-1.5">
            {broken.map((ref) => {
              const tab = refTab(ref);
              return (
                <UsageRow
                  key={ref.path.join(".")}
                  label={describeRef(content, ref)}
                  detail={ref.src}
                  onOpen={tab ? () => onOpenTab(tab) : null}
                >
                  <button type="button" onClick={() => setReplacing(ref)} className={btnNeutral}>
                    <Replace aria-hidden="true" className="size-3.5 text-cyan-400" />
                    Reemplazar
                  </button>
                  <button
                    type="button"
                    onClick={() => updateContent((prev) => removeRefs(prev, [ref]))}
                    className={btnDanger}
                  >
                    <Unlink aria-hidden="true" className="size-3.5" />
                    Quitar
                  </button>
                </UsageRow>
              );
            })}
          </ul>
        </AdminSection>
      ) : null}

      {/* Dos columnas solo si el panel es ancho (container query) y hay una imagen elegida */}
      <div className="@container">
      <div className={`grid gap-4 ${current && !selecting ? "@4xl:grid-cols-[minmax(0,1fr)_24rem]" : ""}`}>
        <section aria-label="Archivos" className="min-w-0">
          {files === null ? (
            <div className="flex flex-col items-center gap-2 py-16 text-gray-500">
              <Loader2 aria-hidden="true" className="size-7 animate-spin" />
              <p className="text-sm">Cargando archivos…</p>
            </div>
          ) : visible.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-16 text-gray-500">
              <ImageIcon aria-hidden="true" className="size-10 opacity-30" />
              <p className="text-sm">{files.length ? "Ningún archivo coincide" : "La biblioteca está vacía"}</p>
            </div>
          ) : (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3">
              {visible.map((file) => {
                const uses = bySrc.get(file.src)?.length ?? 0;
                // En modo selección: marcado para eliminar; si no, abierto en el detalle
                const isPicked = selecting && picked.has(file.src);
                const isSelected = selecting ? isPicked : file.src === selected;
                const locked = selecting && uses > 0;
                return (
                  <li key={file.src}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={selecting ? `${isPicked ? "Desmarcar" : "Marcar"} ${fileName(file.src)}` : undefined}
                      disabled={locked}
                      title={locked ? "En uso: quita antes sus usos para poder eliminarlo" : undefined}
                      onClick={(e) =>
                        selecting ? togglePick(file.src, e) : setSelected(isSelected ? null : file.src)
                      }
                      className={`group w-full overflow-hidden rounded-lg border-2 bg-black text-left transition-[border-color,box-shadow,opacity] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 disabled:cursor-not-allowed disabled:opacity-40 ${
                        isSelected
                          ? selecting
                            ? "border-red-400 ring-2 ring-red-400/30"
                            : "border-cyan-400 ring-2 ring-cyan-400/30"
                          : "border-white/10 enabled:hover:border-white/30"
                      }`}
                    >
                      <span className="relative block">
                        <MediaThumb src={file.src} alt="" className="aspect-square w-full" />
                        {selecting && !locked ? (
                          <span
                            aria-hidden="true"
                            className={`absolute right-1.5 top-1.5 grid size-5 place-items-center rounded border-2 shadow ${
                              isPicked ? "border-red-400 bg-red-500 text-white" : "border-white/70 bg-black/60 text-transparent"
                            }`}
                          >
                            <Check className="size-3.5" strokeWidth={3} />
                          </span>
                        ) : null}
                        <span
                          className={`absolute left-1.5 top-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold shadow ${
                            uses ? "bg-cyan-500 text-white" : "bg-black/75 text-gray-300"
                          }`}
                        >
                          {uses ? `${uses} uso${uses > 1 ? "s" : ""}` : "Sin uso"}
                        </span>
                      </span>
                      <span className="block space-y-0.5 p-2">
                        <span className="block truncate text-[11px] font-medium text-white" title={fileName(file.src)}>
                          {fileName(file.src)}
                        </span>
                        <span className="flex min-w-0 items-center gap-1 text-[10px] text-gray-500">
                          <FolderOpen aria-hidden="true" className="size-3 shrink-0" />
                          <span className="truncate">{folderOf(file.src)}</span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {current && !selecting ? (
          <div className="order-first @4xl:order-none">
            <FileDetail
              file={current}
              refs={bySrc.get(current.src) ?? []}
              content={content}
              updateContent={updateContent}
              commitContent={commitContent}
              onOpenTab={onOpenTab}
              onRenamed={(url) => {
                setSelected(url);
                load();
              }}
              onDeleted={() => {
                setSelected(null);
                load();
              }}
            />
          </div>
        ) : null}
      </div>
      </div>

      <MediaPicker
        isOpen={Boolean(replacing)}
        onClose={() => setReplacing(null)}
        onSelect={({ src }) => {
          const ref = replacing;
          if (ref) updateContent((prev: Content) => replaceRef(prev, ref, src));
          setReplacing(null);
        }}
        // Lo que se suba va a la carpeta de la sección (la ruta rota puede tener una carpeta inválida)
        folder={String(replacing?.path[0] || "misc")}
      />
    </div>
  );
}
