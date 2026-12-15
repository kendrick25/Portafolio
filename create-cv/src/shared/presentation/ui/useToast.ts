// Estado de un aviso flotante (lo pinta <Toast>): mostrar, ocultar y cierre automático.
import { useCallback, useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";

export type ToastTone = "info" | "ok" | "err";

export interface ToastMessage {
  /** Cambia en cada aviso: el mismo texto dos veces vuelve a anunciarse */
  id: number;
  text: string;
  tone: ToastTone;
  /** Por defecto, según el tono (Info / CheckCircle2 / AlertCircle) */
  icon?: LucideIcon;
}

/** Tiempo en pantalla por tono; los errores duran más para poder leerlos */
const DURATION: Record<ToastTone, number> = { info: 2800, ok: 2800, err: 6000 };

export function useToast() {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  /** `duration`: ms en pantalla; 0 = hasta el siguiente aviso o hasta cerrarlo */
  const show = useCallback(
    (text: string, tone: ToastTone, { icon, duration = DURATION[tone] }: { icon?: LucideIcon; duration?: number } = {}) => {
      clearTimeout(timer.current);
      setToast({ id: Date.now(), text, tone, icon });
      if (duration > 0) timer.current = setTimeout(() => setToast(null), duration);
    },
    []
  );

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    setToast(null);
  }, []);

  return { toast, show, hide };
}
