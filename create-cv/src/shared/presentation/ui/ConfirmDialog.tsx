import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { CircleHelp, Trash2 } from "lucide-react";
import { useModalFocus } from "../hooks/focus";
import { confirmStore, type ConfirmRequest } from "./confirm";

const btn =
  "min-h-10 rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2";

function Dialog({ request }: { request: ConfirmRequest }) {
  const { title, message, confirmLabel, cancelLabel = "Cancelar", tone = "default", answer } = request;
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const danger = tone === "danger";
  const Icon = danger ? Trash2 : CircleHelp;
  // El foco entra en «Cancelar» (el primero): un Intro de más no borra nada
  useModalFocus(ref, true, () => answer(false));

  return createPortal(
    <div
      ref={ref}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={`${id}-title`}
      aria-describedby={message ? `${id}-message` : undefined}
      onClick={() => answer(false)}
      className="fixed inset-0 z-[90] grid place-items-center bg-black/70 p-4 backdrop-blur-sm transition-opacity duration-150 starting:opacity-0"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-white/10 bg-zinc-900 p-5 text-gray-200 shadow-2xl transition-transform duration-150 starting:scale-95"
      >
        <div className="flex gap-4">
          <span
            className={`grid size-10 shrink-0 place-items-center rounded-full ${
              danger ? "bg-red-500/15 text-red-300" : "bg-cyan-500/15 text-cyan-300"
            }`}
          >
            <Icon aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0 pt-1.5">
            <h2 id={`${id}-title`} className="text-base font-semibold text-balance break-words text-white">
              {title}
            </h2>
            {message ? (
              <p id={`${id}-message`} className="mt-2 text-sm leading-relaxed text-pretty text-gray-400">
                {message}
              </p>
            ) : null}
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-2 sm:flex sm:justify-end">
          <button
            type="button"
            onClick={() => answer(false)}
            className={`${btn} border border-white/15 text-gray-200 hover:bg-white/10 focus-visible:outline-cyan-400`}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => answer(true)}
            className={`${btn} text-white ${
              danger
                ? "bg-red-600 hover:bg-red-500 focus-visible:outline-red-300"
                : "bg-cyan-700 hover:bg-cyan-600 focus-visible:outline-cyan-300"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/** Modal único de confirmación: se monta una vez y atiende a `askConfirm` */
export function ConfirmDialog() {
  const request = useSyncExternalStore(confirmStore.subscribe, confirmStore.read);
  // Al desmontarse, la pregunta pendiente queda cancelada
  useEffect(() => () => confirmStore.read()?.answer(false), []);
  return request ? <Dialog request={request} /> : null;
}
