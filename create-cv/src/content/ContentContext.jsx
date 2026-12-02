import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import defaultContent from "./defaultContent";
import siteContent from "./siteContent.json";

const ContentContext = createContext(null);
const STORAGE_KEY = "portafolio-content-v1";
const MODE_KEY = "portafolio-color-mode";

function deepMerge(base, patch) {
  if (Array.isArray(base) && Array.isArray(patch)) return patch;
  if (base && patch && typeof base === "object" && typeof patch === "object") {
    const out = { ...base };
    for (const key of Object.keys(patch)) {
      out[key] =
        key in base ? deepMerge(base[key], patch[key]) : patch[key];
    }
    return out;
  }
  return patch === undefined ? base : patch;
}

function stripInicioNav(nav) {
  if (!Array.isArray(nav)) return nav;
  return nav.filter(
    ({ href, label }) => href !== "#home" && label !== "Inicio"
  );
}

/** Si falta el enlace a la sección de servicios, lo inserta antes de Contáctame */
function ensureServicesNav(nav) {
  if (!Array.isArray(nav)) return nav;
  if (nav.some(({ href }) => href === "#services")) return nav;
  const item = {
    href: "#services",
    label: "Servicios",
    color: "#d1d5db",
    hoverColor: "#22d3ee",
  };
  const contactIdx = nav.findIndex(({ href }) => href === "#contact");
  if (contactIdx >= 0) {
    return [...nav.slice(0, contactIdx), item, ...nav.slice(contactIdx)];
  }
  return [...nav, item];
}

function normalizeNav(nav) {
  return ensureServicesNav(stripInicioNav(nav));
}

function readStoredMode(fallback) {
  try {
    const m = localStorage.getItem(MODE_KEY);
    if (m === "light" || m === "dark") return m;
  } catch {
    /* ignore */
  }
  return fallback === "light" ? "light" : "dark";
}

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const merged = deepMerge(
        deepMerge(defaultContent, siteContent),
        JSON.parse(raw)
      );
      if (merged.nav) merged.nav = normalizeNav(merged.nav);
      merged.colorMode = readStoredMode(merged.colorMode);
      return merged;
    }
  } catch {
    /* ignore corrupt draft */
  }
  const fresh = deepMerge(defaultContent, siteContent);
  if (fresh.nav) fresh.nav = normalizeNav(fresh.nav);
  fresh.colorMode = readStoredMode(fresh.colorMode);
  return fresh;
}

export function ContentProvider({ children }) {
  const [content, setContent] = useState(loadInitial);
  const [status, setStatus] = useState("idle");
  const [lastSavedAt, setLastSavedAt] = useState(null);

  useEffect(() => {
    try {
      const toSave = { ...content };
      if (toSave.nav) toSave.nav = normalizeNav(toSave.nav);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      /* quota */
    }
  }, [content]);

  const updateContent = useCallback((updater) => {
    setContent((prev) =>
      typeof updater === "function" ? updater(prev) : deepMerge(prev, updater)
    );
  }, []);

  /** Cambia dark ↔ light (persiste en localStorage + content) */
  const setColorMode = useCallback((mode) => {
    const next = mode === "light" ? "light" : "dark";
    try {
      localStorage.setItem(MODE_KEY, next);
    } catch {
      /* ignore */
    }
    setContent((prev) => ({ ...prev, colorMode: next }));
  }, []);

  const toggleColorMode = useCallback(() => {
    setContent((prev) => {
      const next = prev.colorMode === "light" ? "dark" : "light";
      try {
        localStorage.setItem(MODE_KEY, next);
      } catch {
        /* ignore */
      }
      return { ...prev, colorMode: next };
    });
  }, []);

  const colorMode = content.colorMode === "light" ? "light" : "dark";

  const saveToDisk = useCallback(async () => {
    setStatus("saving");
    try {
      const payload = { ...content };
      if (payload.nav) payload.nav = normalizeNav(payload.nav);
      const res = await fetch("/__admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload, null, 2),
      });
      if (!res.ok) throw new Error(await res.text());
      setLastSavedAt(new Date());
      setStatus("saved");
      return true;
    } catch (err) {
      setStatus("error");
      console.error(err);
      return false;
    }
  }, [content]);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(content, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "portafolio-content.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [content]);

  const importJson = useCallback(
    async (file) => {
      const text = await file.text();
      const data = JSON.parse(text);
      setContent((prev) => deepMerge(prev, data));
      setStatus("imported");
    },
    []
  );

  const resetContent = useCallback(() => {
    const fresh = deepMerge(defaultContent, siteContent);
    fresh.colorMode = readStoredMode(fresh.colorMode);
    setContent(fresh);
    setStatus("reset");
  }, []);

  const value = useMemo(
    () => ({
      content,
      colorMode,
      setColorMode,
      toggleColorMode,
      updateContent,
      saveToDisk,
      exportJson,
      importJson,
      resetContent,
      status,
      lastSavedAt,
    }),
    [
      content,
      colorMode,
      setColorMode,
      toggleColorMode,
      updateContent,
      saveToDisk,
      exportJson,
      importJson,
      resetContent,
      status,
      lastSavedAt,
    ]
  );

  return (
    <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
  );
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error("useContent must be used within ContentProvider");
  return ctx;
}

/** Actualiza un camino anidado: updatePath(["home","paragraph"], valor) */
export function updatePath(obj, path, value) {
  if (path.length === 0) return value;
  const [head, ...rest] = path;
  const base = Array.isArray(obj) ? [...obj] : { ...obj };
  base[head] = rest.length
    ? updatePath(obj[head] ?? (typeof rest[0] === "number" ? [] : {}), rest, value)
    : value;
  return base;
}
