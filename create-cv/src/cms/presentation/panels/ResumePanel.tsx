// Currículum: datos, vista previa y PDF generados. Se guarda solo en curriculum/datos.json,
// aparte del contenido del sitio: la web solo recibe el PDF elegido para el botón del CV.
import { askConfirm } from "../../../shared/presentation/ui/confirm";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { FileText, Loader2 } from "lucide-react";
import { useStoredState } from "../../../shared/presentation/hooks/storedState";
import { emptyResume, type Resume } from "../../domain/resume";
import { resumeHref, type ResumePdf } from "../../domain/resumePdf";
import type { ContentContextValue } from "../../application";
import { handleTablistKeyDown } from "../../../shared/presentation/hooks/focus";
import { focusRing, type Patch } from "../resumeUi";
import { resumeApi } from "../../infrastructure/resumeApi";
import { ResumeEditor } from "../organisms/ResumeEditor";
import { ResumePreview } from "../organisms/ResumePreview";
import { ResumePdfRow } from "../organisms/ResumePdfRow";

const SAVE_DELAY = 600;

const VIEWS = [
  { id: "data", label: "Datos" },
  { id: "preview", label: "Vista previa" },
  { id: "pdfs", label: "PDF" },
] as const;

type View = (typeof VIEWS)[number]["id"];

const defaultPdfName = (name: string) => {
  const words = name.trim().split(/\s+/);
  // Nombre y primer apellido de «Nombre Segundo Apellido Apellido»
  const short = words.length > 3 ? [words[0], words[words.length - 2]] : words;
  return ["CV", ...short].filter(Boolean).join("-");
};

export function ResumePanel({ content, commitContent }: Pick<ContentContextValue, "content" | "commitContent">) {
  const [resume, setResume] = useState<Resume | null>(null);
  const [pdfs, setPdfs] = useState<ResumePdf[]>([]);
  const [view, setView] = useStoredState<View>("admin-resume-view", "data", (v) => VIEWS.some((view) => view.id === v));
  const [busy, setBusy] = useState<"" | "pdf" | "action">("");
  const [error, setError] = useState("");
  const [fresh, setFresh] = useState("");
  const [saved, setSaved] = useState<"" | "saving" | "saved">("");
  /** Cambios sin escribir en disco */
  const pending = useRef<Resume | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    const next = pending.current;
    if (!next) return;
    pending.current = null;
    try {
      await resumeApi("", "PUT", { resume: next });
      if (!pending.current) setSaved("saved");
    } catch (err) {
      pending.current ??= next;
      setSaved("");
      setError(`No se guardaron los datos del currículum: ${(err as Error).message}`);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    Promise.all([resumeApi<{ resume: Resume | null }>(), resumeApi<ResumePdf[]>("/pdfs")])
      .then(([data, list]) => {
        if (!alive) return;
        setResume({ ...emptyResume, ...data.resume });
        setPdfs(list);
      })
      .catch((err: Error) => alive && setError(`${err.message} (¿está corriendo npm run dev?)`));
    return () => {
      alive = false;
      // Al cambiar de sección o cerrar el panel no se pierde lo último escrito
      flush();
    };
  }, [flush]);

  if (!resume) {
    return error ? (
      <p role="alert" className="text-sm text-red-300">{error}</p>
    ) : (
      <p className="text-sm text-gray-400">Cargando currículum…</p>
    );
  }

  const patch: Patch = (changes) => {
    const next = { ...(pending.current ?? resume), ...changes };
    pending.current = next;
    setResume(next);
    setSaved("saving");
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, SAVE_DELAY);
  };

  const run = async (action: () => Promise<unknown>, kind: "pdf" | "action" = "action") => {
    setBusy(kind);
    setError("");
    try {
      await action();
      setPdfs(await resumeApi<ResumePdf[]>("/pdfs"));
      return true;
    } catch (err) {
      setError((err as Error).message);
      return false;
    } finally {
      setBusy("");
    }
  };

  const generate = () =>
    run(async () => {
      await flush();
      const { name } = await resumeApi<{ name: string }>("/pdfs", "POST", { resume, name: defaultPdfName(resume.name) });
      setFresh(name);
      setView("pdfs");
    }, "pdf");

  const publish = async (pdf: ResumePdf) => {
    const accepted = await askConfirm({
      title: `¿Usar «${pdf.name}» en el botón del CV?`,
      message: "Será el PDF que se abra desde la web. Se guarda ahora todo el contenido del panel.",
      confirmLabel: "Usar este PDF",
    });
    if (!accepted) return;
    run(async () => {
      const { href } = await resumeApi<{ href: string }>("/pdfs/publish", "POST", { name: pdf.name });
      const { home } = content;
      const ok = await commitContent({ ...content, home: { ...home, ctaSecondary: { ...home.ctaSecondary, href } } });
      if (!ok) throw new Error("El PDF está listo, pero no se guardó el contenido: pulsa Guardar.");
      await resumeApi("/pdfs/clean", "POST", {});
    });
  };

  const panels: Record<View, ReactNode> = {
    data: <ResumeEditor resume={resume} patch={patch} />,
    preview: <ResumePreview resume={resume} patch={patch} />,
    pdfs: pdfs.length ? (
      <ul className="space-y-3">
        {pdfs.map((pdf) => (
          <ResumePdfRow
            key={`${pdf.origin}/${pdf.name}`}
            pdf={pdf}
            published={content.home.ctaSecondary.href === resumeHref(pdf.name)}
            fresh={pdf.name === fresh}
            busy={busy !== ""}
            run={run}
            onPublish={() => publish(pdf)}
          />
        ))}
      </ul>
    ) : (
      <p className="py-10 text-center text-sm text-gray-400">
        Aún no hay PDF. Pulsa «Generar PDF» para crear el primero con los datos actuales.
      </p>
    ),
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Currículum"
          onKeyDown={(e) => handleTablistKeyDown(e, (key) => setView(key as View))}
          className="flex gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1"
        >
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              role="tab"
              data-tab={v.id}
              id={`resume-tab-${v.id}`}
              aria-selected={view === v.id}
              aria-controls="resume-panel"
              tabIndex={view === v.id ? 0 : -1}
              onClick={() => setView(v.id)}
              className={`min-h-9 rounded-md px-3 text-xs font-semibold transition-colors ${focusRing} ${
                view === v.id ? "bg-cyan-500/20 text-cyan-200" : "text-gray-400 hover:text-white"
              }`}
            >
              {v.label}
              {v.id === "pdfs" ? <span className="ml-1.5 tabular-nums">{pdfs.length}</span> : null}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span role="status" className="text-xs text-gray-400">
            {saved === "saving" ? "Guardando…" : saved === "saved" ? "Datos guardados" : ""}
          </span>
          <button
            type="button"
            disabled={busy !== "" || !resume.name.trim()}
            onClick={generate}
            className={`inline-flex min-h-9 items-center gap-2 rounded-lg bg-cyan-500 px-4 text-xs font-bold text-zinc-950 transition-colors hover:bg-cyan-400 disabled:pointer-events-none disabled:opacity-50 ${focusRing}`}
          >
            {busy === "pdf" ? (
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <FileText aria-hidden="true" className="size-4" />
            )}
            {busy === "pdf" ? "Generando…" : "Generar PDF"}
          </button>
        </div>
      </div>
      {error ? (
        <p role="alert" className="rounded-lg border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {error}
        </p>
      ) : null}
      <div role="tabpanel" id="resume-panel" aria-labelledby={`resume-tab-${view}`} className="space-y-4">
        {panels[view]}
      </div>
    </>
  );
}
