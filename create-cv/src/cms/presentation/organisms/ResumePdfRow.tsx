import { askConfirm } from "../../../shared/presentation/ui/confirm";
import { useState } from "react";
import { Check, Download, ExternalLink, FileText, Globe, Pencil, Trash2, X } from "lucide-react";
import type { ResumePdf } from "../../domain/resumePdf";
import { inputCls } from "../../../shared/presentation/ui/formStyles";
import { resumeApi, resumePdfFile } from "../../infrastructure/resumeApi";
import { btn } from "../resumeUi";

const formatDate = (ms: number) => new Date(ms).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" });

export function ResumePdfRow({
  pdf,
  published,
  fresh,
  busy,
  run,
  onPublish,
}: {
  pdf: ResumePdf;
  published: boolean;
  fresh: boolean;
  busy: boolean;
  /** Ejecuta una acción, muestra su error y recarga la lista */
  run: (action: () => Promise<unknown>) => Promise<boolean>;
  onPublish: () => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);

  const open = (download: boolean) =>
    run(async () => {
      const url = URL.createObjectURL(await resumePdfFile(pdf.name));
      const a = document.createElement("a");
      a.href = url;
      if (download) a.download = pdf.name;
      else a.target = "_blank";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    });

  const rename = async () => {
    if (draft?.trim() && (await run(() => resumeApi("/pdfs/rename", "POST", { name: pdf.name, to: draft })))) setDraft(null);
  };

  const locked = published ? "Es el de la web: elige otro antes" : undefined;
  const details = [
    pdf.origin === "uploaded" ? "Subido a la web" : null,
    formatDate(pdf.modified),
    pdf.pages ? `${pdf.pages} ${pdf.pages === 1 ? "página" : "páginas"}` : null,
    `${Math.max(1, Math.round(pdf.size / 1024))} KB`,
  ].filter(Boolean);

  return (
    <li
      className={`grid gap-3 rounded-xl border p-3 ${
        published ? "border-emerald-400/40 bg-emerald-500/5" : fresh ? "border-cyan-400/60 bg-cyan-500/5" : "border-white/10 bg-white/[0.03]"
      }`}
    >
      <div className="flex items-start gap-3">
        <FileText aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-gray-400" />
        {draft === null ? (
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold break-words text-white">{pdf.name}</p>
            <p className="mt-0.5 text-xs text-gray-400">{details.join(" · ")}</p>
          </div>
        ) : (
          <form
            className="flex min-w-0 flex-1 flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              rename();
            }}
          >
            <input
              autoFocus
              aria-label="Nuevo nombre"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className={`${inputCls} min-w-40 flex-1`}
            />
            <button type="submit" disabled={busy || !draft.trim()} className={btn}>
              <Check aria-hidden="true" className="size-3.5" />
              Renombrar
            </button>
            <button type="button" onClick={() => setDraft(null)} aria-label="Cancelar" className={btn}>
              <X aria-hidden="true" className="size-3.5" />
            </button>
          </form>
        )}
        {published ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-emerald-300">
            <Globe aria-hidden="true" className="size-3.5" />
            En la web
          </span>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        {published ? null : (
          <button type="button" disabled={busy} onClick={onPublish} className={btn}>
            <Globe aria-hidden="true" className="size-3.5" />
            Usar en la web
          </button>
        )}
        <button type="button" disabled={busy} onClick={() => open(false)} className={btn}>
          <ExternalLink aria-hidden="true" className="size-3.5" />
          Ver
        </button>
        <button type="button" disabled={busy} onClick={() => open(true)} className={btn}>
          <Download aria-hidden="true" className="size-3.5" />
          Descargar
        </button>
        <button
          type="button"
          disabled={busy || published}
          title={locked}
          onClick={() => setDraft(pdf.name.replace(/\.pdf$/i, ""))}
          className={btn}
        >
          <Pencil aria-hidden="true" className="size-3.5" />
          Renombrar
        </button>
        <button
          type="button"
          disabled={busy || published}
          title={locked}
          onClick={async () => {
            const accepted = await askConfirm({
              title: `¿Eliminar «${pdf.name}»?`,
              message: "El PDF se borra del disco. No se puede deshacer.",
              confirmLabel: "Eliminar",
              tone: "danger",
            });
            if (accepted) {
              run(() => resumeApi(`/pdfs?name=${encodeURIComponent(pdf.name)}`, "DELETE"));
            }
          }}
          className={`${btn} hover:border-red-400/50 hover:text-red-300`}
        >
          <Trash2 aria-hidden="true" className="size-3.5" />
          Eliminar
        </button>
      </div>
    </li>
  );
}
