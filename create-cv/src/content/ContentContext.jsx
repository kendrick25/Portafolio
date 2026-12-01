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

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return deepMerge(
        deepMerge(defaultContent, siteContent),
        JSON.parse(raw)
      );
    }
  } catch {
    /* ignore corrupt draft */
  }
  return deepMerge(defaultContent, siteContent);
}

export function ContentProvider({ children }) {
  const [content, setContent] = useState(loadInitial);
  const [status, setStatus] = useState("idle");
  const [lastSavedAt, setLastSavedAt] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
    } catch {
      /* quota */
    }
  }, [content]);

  const updateContent = useCallback((updater) => {
    setContent((prev) =>
      typeof updater === "function" ? updater(prev) : deepMerge(prev, updater)
    );
  }, []);

  const saveToDisk = useCallback(async () => {
    setStatus("saving");
    try {
      const res = await fetch("/__admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content, null, 2),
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
    setContent(fresh);
    setStatus("reset");
  }, []);

  const value = useMemo(
    () => ({
      content,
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
