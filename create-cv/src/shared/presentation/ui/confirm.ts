// Confirmaciones de la app: `askConfirm` sustituye al `confirm` del navegador y
// ConfirmDialog (montado una vez) pinta la pregunta abierta.

export interface ConfirmOptions {
  /** La pregunta, corta: «¿Eliminar «Inslab»?» */
  title: string;
  /** Qué pasa si se acepta */
  message?: string;
  /** El verbo de la acción; no «Aceptar» */
  confirmLabel: string;
  cancelLabel?: string;
  /** "danger": borra algo */
  tone?: "danger" | "default";
}

export interface ConfirmRequest extends ConfirmOptions {
  answer: (accepted: boolean) => void;
}

let current: ConfirmRequest | null = null;
const listeners = new Set<() => void>();

function show(next: ConfirmRequest | null) {
  current = next;
  listeners.forEach((notify) => notify());
}

/** Pregunta y espera la respuesta: true solo si se acepta */
export function askConfirm(options: ConfirmOptions): Promise<boolean> {
  // Una pregunta cada vez: la anterior queda cancelada
  current?.answer(false);
  return new Promise((resolve) => {
    const request: ConfirmRequest = {
      ...options,
      answer: (accepted) => {
        if (current === request) show(null);
        resolve(accepted);
      },
    };
    show(request);
  });
}

export const confirmStore = {
  subscribe: (notify: () => void) => {
    listeners.add(notify);
    return () => {
      listeners.delete(notify);
    };
  },
  read: () => current,
};
