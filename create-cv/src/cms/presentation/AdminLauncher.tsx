import { useEffect, useState } from "react";
import { Settings } from "lucide-react";
import { useContent } from "../application/useContent";
import { AdminPanel } from "./AdminPanel";
import { ReloadNotice } from "./molecules/ReloadNotice";

const ADMIN_KEY = "portafolio-admin-open";

function readHashOpen() {
  return window.location.hash === "#/admin";
}

export function AdminLauncher() {
  const { lastSavedAt } = useContent();
  const [open, setOpen] = useState(readHashOpen);
  /** Guardado cuyo aviso ya se cerró: el siguiente vuelve a mostrarlo */
  const [dismissed, setDismissed] = useState<Date | null>(null);
  const notice = (className?: string) =>
    lastSavedAt && lastSavedAt !== dismissed ? (
      <ReloadNotice onClose={() => setDismissed(lastSavedAt)} className={className} />
    ) : null;

  useEffect(() => {
    const onHash = () => setOpen(readHashOpen());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const openPanel = () => {
    window.location.hash = "#/admin";
    setOpen(true);
  };

  const closePanel = () => {
    if (window.location.hash === "#/admin") {
      history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
    }
    setOpen(false);
  };

  useEffect(() => {
    try {
      localStorage.setItem(ADMIN_KEY, open ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [open]);

  if (!import.meta.env.DEV && !open) return null;

  return (
    <>
      <button
        type="button"
        onClick={openPanel}
        aria-label="Abrir panel de administración"
        title="Panel local (DEV)"
        // En móvil, a la izquierda: a la derecha está el botón de volver arriba
        className="fixed bottom-4 right-4 max-[961px]:right-auto max-[961px]:left-4 z-50 w-12 h-12 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white grid place-items-center shadow-lg transition-[transform,background-color] duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
      >
        <Settings aria-hidden="true" className="size-5" />
      </button>
      {/* Con el panel abierto va dentro de él: es un diálogo modal y el foco no sale */}
      {open ? <AdminPanel onClose={closePanel} notice={notice()} /> : notice("fixed inset-x-0 top-0 z-[70]")}
    </>
  );
}
