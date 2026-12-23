import { askConfirm } from "../../../shared/presentation/ui/confirm";
import { useEffect, useState } from "react";
import { ExternalLink, FileText, Loader2, Pencil, Trash2, Unlink } from "lucide-react";
import { libraryApi } from "../../infrastructure/libraryApi";
import {
  describeRef,
  findImageRefs,
  refTab,
  removeRefs,
  replaceSrc,
  setAltForSrc,
  type ImageRef,
} from "../../domain/mediaLibrary";
import type { Content } from "../../domain/types";
import { AdminSection } from "../molecules/AdminSection";
import { inputCls } from "../../../shared/presentation/ui/formStyles";
import { isDocumentSrc, isVideoSrc } from "../../../shared/application/media";
import { fileName, splitExtension, formatBytes } from "../../../shared/application/files";
import { btnNeutral, btnDanger, type ContentAccess } from "../libraryUi";
import type { LibraryFile } from "../../domain/ports";
import { UsageRow } from "../molecules/UsageRow";

/** Texto alternativo común a todos los usos con alt, o null si difieren */
function commonAlt(refs: ImageRef[]): string | null {
  const alts = [...new Set(refs.filter((r) => r.kind === "object").map((r) => r.alt))];
  return alts.length <= 1 ? (alts[0] ?? "") : null;
}

export function LibraryFileDetail({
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
  const [base, ext] = splitExtension(fileName(file.src));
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
    const accepted = await askConfirm({
      title: `¿Renombrar «${fileName(file.src)}»?`,
      message: refs.length
        ? `Se actualizan ${refs.length} referencia(s). El contenido se guarda en disco ahora, incluidos los demás cambios pendientes.`
        : undefined,
      confirmLabel: "Renombrar",
    });
    if (!accepted) return;
    setBusy("rename");
    setError("");
    try {
      const url = await libraryApi.rename(file.src, name);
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
    const accepted = await askConfirm({
      title: `¿Eliminar «${fileName(file.src)}»?`,
      message: "El archivo se borra del disco. No se puede deshacer.",
      confirmLabel: "Eliminar",
      tone: "danger",
    });
    if (!accepted) return;
    setBusy("delete");
    setError("");
    try {
      await libraryApi.remove(file.src);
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
        <dd className="text-gray-300">{formatBytes(file.size)}</dd>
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
              onClick={async () => {
                const accepted = await askConfirm({
                  title: `¿Quitar el archivo de sus ${refs.length} usos?`,
                  message: "Deja de salir en esos sitios; el archivo sigue en la biblioteca.",
                  confirmLabel: "Quitar todas",
                  tone: "danger",
                });
                if (accepted) {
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
