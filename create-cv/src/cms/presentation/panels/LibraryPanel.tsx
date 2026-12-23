// Biblioteca de medios: imágenes y vídeos de public/images, dónde se usa cada uno,
// renombrar, texto alternativo, quitar referencias y eliminar archivos sin uso (uno o varios).
import { askConfirm } from "../../../shared/presentation/ui/confirm";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { ListChecks, Image as ImageIcon, Loader2, RefreshCw, Search } from "lucide-react";
import { useStoredState } from "../../../shared/presentation/hooks/storedState";
import { libraryApi } from "../../infrastructure/libraryApi";
import {
  LIBRARY_PREFIX,
  findImageRefs,
  groupRefsBySrc,
  removeRefs,
  replaceRef,
  type ImageRef,
} from "../../domain/mediaLibrary";
import { tidyLibrary } from "../../application/tidyLibrary";
import { planMoves } from "../../domain/libraryFolders";
import type { Content } from "../../domain/types";
import { MediaPicker } from "../organisms/MediaPicker";
import { LibraryBrokenRefs } from "../organisms/LibraryBrokenRefs";
import { LibraryGrid } from "../organisms/LibraryGrid";
import { LibraryTidy } from "../organisms/LibraryTidy";
import { LibrarySelectionBar } from "../molecules/LibrarySelectionBar";
import { AdminSection } from "../molecules/AdminSection";
import { inputCls } from "../../../shared/presentation/ui/formStyles";
import { isVideoSrc } from "../../../shared/application/media";
import { fileName, formatBytes } from "../../../shared/application/files";
import { btnNeutral, type ContentAccess } from "../libraryUi";
import type { LibraryFile } from "../../domain/ports";
import { LibraryFileDetail } from "../organisms/LibraryFileDetail";

type LibraryFilter = "all" | "used" | "unused" | "video";

const FILTERS: { id: LibraryFilter; label: string }[] = [
  { id: "all", label: "Todas" },
  { id: "used", label: "En uso" },
  { id: "unused", label: "Sin uso" },
  { id: "video", label: "Vídeos" },
];

export function LibraryPanel({ content, updateContent, commitContent, onOpenTab }: ContentAccess) {
  /** null = cargando */
  const [files, setFiles] = useState<LibraryFile[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useStoredState<LibraryFilter>("admin-library-filter", "all");
  const [selected, setSelected] = useStoredState<string | null>("admin-library-file", null);
  /** Referencia rota a reemplazar */
  const [replacing, setReplacing] = useState<ImageRef | null>(null);
  /** Selección múltiple para eliminar varios archivos sin uso a la vez */
  const [selecting, setSelecting] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  /** Último archivo marcado: Mayús + clic marca el rango hasta él */
  const [anchor, setAnchor] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkMessage, setBulkMessage] = useState<{ tone: "ok" | "err"; text: string } | null>(null);

  const [tidying, setTidying] = useState(false);
  const latest = useRef(content);
  useLayoutEffect(() => {
    latest.current = content;
  });

  const load = useCallback(async () => {
    setLoadError("");
    try {
      setFiles(await libraryApi.details());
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

  const moves = useMemo(() => (files ? planMoves(content, files.map((f) => f.src)) : []), [content, files]);

  const tidy = async () => {
    const accepted = await askConfirm({
      title: `¿Ordenar ${moves.length} archivo(s)?`,
      message:
        "Se mueven a su carpeta y se actualizan sus rutas. El contenido se guarda en disco ahora, incluidos los demás cambios pendientes.",
      confirmLabel: "Ordenar",
    });
    if (!accepted) return;
    setTidying(true);
    setBulkMessage(null);
    try {
      await tidyLibrary(libraryApi, () => latest.current, commitContent);
      setSelected(null);
      setBulkMessage({ tone: "ok", text: `${moves.length} archivo(s) ordenados.` });
    } catch (err) {
      setBulkMessage({ tone: "err", text: (err as Error).message });
    } finally {
      setTidying(false);
      load();
    }
  };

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
    const total = formatBytes(targets.reduce((sum, f) => sum + f.size, 0));
    const accepted = await askConfirm({
      title: `¿Eliminar ${targets.length} archivo(s)?`,
      message: `Se borran del disco (${total}). No se puede deshacer.`,
      confirmLabel: "Eliminar",
      tone: "danger",
    });
    if (!accepted) return;
    setBulkBusy(true);
    setBulkMessage(null);
    const failed: string[] = [];
    // De uno en uno: un fallo no detiene el resto y se informa al final
    for (const file of targets) {
      try {
        await libraryApi.remove(file.src);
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
          <LibrarySelectionBar
            picked={pickedFiles}
            candidates={visibleUnused.length}
            allPicked={allVisiblePicked}
            busy={bulkBusy}
            onToggleAll={toggleAllVisible}
            onRemove={removePicked}
            onCancel={stopSelecting}
          />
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

      {moves.length ? <LibraryTidy moves={moves} busy={tidying} onTidy={tidy} /> : null}

      {broken.length ? (
        <LibraryBrokenRefs
          refs={broken}
          content={content}
          onOpenTab={onOpenTab}
          onReplace={setReplacing}
          onRemove={(ref) => updateContent((prev) => removeRefs(prev, [ref]))}
        />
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
            <LibraryGrid
              files={visible}
              uses={(src) => bySrc.get(src)?.length ?? 0}
              selecting={selecting}
              isPicked={(src) => picked.has(src)}
              selected={selected}
              onPick={togglePick}
              onSelect={setSelected}
            />
          )}
        </section>

        {current && !selecting ? (
          <div className="order-first @4xl:order-none">
            <LibraryFileDetail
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
