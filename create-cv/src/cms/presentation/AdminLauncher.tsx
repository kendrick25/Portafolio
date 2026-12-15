import { useEffect, useState } from "react";
import { Settings } from "lucide-react";
import { AdminPanel } from "./AdminPanel";

const ADMIN_KEY = "portafolio-admin-open";

function readHashOpen() {
  return window.location.hash === "#/admin";
}

export function AdminLauncher() {
  const [open, setOpen] = useState(readHashOpen);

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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) closePanel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!import.meta.env.DEV && !open) return null;

  return (
    <>
      <button
        type="button"
        onClick={openPanel}
        aria-label="Abrir panel de administración"
        title="Panel local (DEV)"
        className="fixed bottom-4 right-4 z-50 w-12 h-12 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white grid place-items-center shadow-lg transition-[transform,background-color] duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
      >
        <Settings aria-hidden="true" className="size-5" />
      </button>
      {open && <AdminPanel onClose={closePanel} />}
    </>
  );
}
