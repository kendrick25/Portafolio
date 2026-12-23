import { useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useBodyScrollLock } from "../hooks/scroll";
import { useModalFocus } from "../hooks/focus";

/** Documento por apartados */
export interface LegalDocument {
  title: string;
  sections: { heading: string; paragraphs: string[]; list?: string[] }[];
}

/**
 * Modal legal estilo MILORD (LegalModal / openLegalModal):
 * abre desde el footer, se cierra con X, fondo o Escape.
 * Se monta en document.body para no quedar atrapado por transforms.
 */
export const LegalModal = ({
  doc,
  onClose,
  closeLabel = "Cerrar",
}: {
  /** null = cerrado */
  doc: LegalDocument | null;
  onClose: () => void;
  closeLabel?: string;
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  useBodyScrollLock(Boolean(doc));
  useModalFocus(dialogRef, Boolean(doc), onClose);

  if (!doc) return null;

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={doc.title}
      className="fixed inset-0 z-[80] grid place-items-center p-5"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" />

      <div
        className="relative z-1 flex max-h-[90dvh] w-[min(100%,46rem)] flex-col overflow-hidden rounded-xl border border-white/10 bg-zinc-950 text-gray-100 shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-end gap-4 border-b border-white/10 px-6 py-2">
          <p className="min-w-0 flex-1 truncate text-sm font-semibold text-white/90">
            {doc.title}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="grid size-9 place-items-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 pr-8 text-[0.92rem] leading-relaxed text-gray-300">
          {(doc.sections || []).map((section, i) => (
            <section key={section.heading || i} className="mb-5 last:mb-0">
              <h2 className="mb-2 text-base font-semibold text-white">
                {section.heading}
              </h2>
              {(section.paragraphs || []).map((p, j) => (
                <p key={j} className="mb-2 last:mb-0">
                  {p}
                </p>
              ))}
              {section.list?.length ? (
                <ul className="mt-1 list-disc space-y-1 pl-5">
                  {section.list.map((item, k) => (
                    <li key={k}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>

        <div className="flex justify-end border-t border-white/10 px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-white/90 transition-colors hover:border-white/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          >
            {closeLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
