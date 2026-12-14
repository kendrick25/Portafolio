import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import defaultContent from "../domain/defaultContent";
import siteContent from "../infrastructure/siteContent.json";
import { adminFetch } from "../infrastructure/adminApi";
import { deepMerge } from "../../shared/application/object";
import { toSkillGroups } from "../domain/skills";
import { resolveTheme } from "../../shared/application/theme/theme";

const ContentContext = createContext(null);
const DRAFT_KEY = "portafolio-content-draft-v2";
/** v1 guardaba el snapshot completo sin versión: tapaba el contenido desplegado */
const LEGACY_DRAFT_KEY = "portafolio-content-v1";
const MODE_KEY = "portafolio-color-mode";
/** Borradores solo para el panel local; en producción manda siteContent.json */
const DRAFTS_ENABLED = import.meta.env.DEV;

/** Hash djb2 del JSON en disco: invalida borradores hechos sobre otra versión */
function fingerprint(text) {
  let hash = 5381;
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
  }
  return (hash >>> 0).toString(36);
}

const SITE_FINGERPRINT = fingerprint(JSON.stringify(siteContent));

function readDraft() {
  try {
    const legacy = localStorage.getItem(LEGACY_DRAFT_KEY);
    if (legacy !== null) {
      localStorage.removeItem(LEGACY_DRAFT_KEY);
      // En DEV se adopta una vez para no perder ediciones sin guardar
      if (DRAFTS_ENABLED && localStorage.getItem(DRAFT_KEY) === null) {
        return JSON.parse(legacy);
      }
    }
    if (!DRAFTS_ENABLED) return null;
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const { base, content } = JSON.parse(raw);
    return base === SITE_FINGERPRINT ? content : null;
  } catch {
    return null; // borrador corrupto o storage bloqueado
  }
}

function writeDraft(content) {
  if (!DRAFTS_ENABLED) return;
  try {
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ base: SITE_FINGERPRINT, content })
    );
  } catch {
    /* quota */
  }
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

/**
 * Modo de color del visitante (preferencia, no contenido): lo elegido en este
 * navegador o, si nunca eligió, el del sistema operativo.
 */
function readInitialMode() {
  try {
    const m = localStorage.getItem(MODE_KEY);
    if (m === "light" || m === "dark") return m;
  } catch {
    /* ignore */
  }
  return window.matchMedia?.("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function storeMode(mode) {
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    /* ignore */
  }
}

/** El contenido no guarda preferencias del visitante (versiones antiguas sí lo hacían) */
function withoutColorMode(data) {
  if (!data || typeof data !== "object" || !("colorMode" in data)) return data;
  const { colorMode: _legacy, ...rest } = data;
  return rest;
}

/** Contenido listo para usar, venga del disco, de un borrador o de un JSON importado */
function normalizeContent(data) {
  const out = withoutColorMode(data);
  if (out.nav) out.nav = normalizeNav(out.nav);
  // Formato antiguo { frontend, backend } → lista de grupos
  if (out.about) out.about = { ...out.about, skills: toSkillGroups(out.about.skills) };
  return out;
}

function loadInitial() {
  const base = deepMerge(defaultContent, siteContent);
  const draft = readDraft();
  return normalizeContent(draft ? deepMerge(base, draft) : base);
}

export function ContentProvider({ children }) {
  const [content, setContent] = useState(loadInitial);
  const [colorMode, setColorModeState] = useState(readInitialMode);
  const [status, setStatus] = useState("idle");
  const [lastSavedAt, setLastSavedAt] = useState(null);

  useEffect(() => {
    const toSave = { ...content };
    if (toSave.nav) toSave.nav = normalizeNav(toSave.nav);
    writeDraft(toSave);
  }, [content]);

  const updateContent = useCallback((updater) => {
    setContent((prev) =>
      typeof updater === "function" ? updater(prev) : deepMerge(prev, updater)
    );
  }, []);

  /** Cambia dark ↔ light (solo en este navegador; no forma parte del contenido) */
  const setColorMode = useCallback((mode) => {
    const next = mode === "light" ? "light" : "dark";
    storeMode(next);
    setColorModeState(next);
  }, []);

  const toggleColorMode = useCallback(() => {
    setColorModeState((prev) => {
      const next = prev === "light" ? "dark" : "light";
      storeMode(next);
      return next;
    });
  }, []);

  /** Tema resuelto una sola vez por cambio (antes: deepMerge + clone en ~20 componentes por render) */
  const theme = useMemo(
    () => resolveTheme(content.theme, colorMode),
    [content.theme, colorMode]
  );

  const persist = useCallback(async (data) => {
    setStatus("saving");
    try {
      const payload = { ...data };
      if (payload.nav) payload.nav = normalizeNav(payload.nav);
      const res = await adminFetch("/__admin/content", {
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
  }, []);

  const saveToDisk = useCallback(() => persist(content), [persist, content]);

  /**
   * Aplica un contenido completo y lo guarda en disco en el mismo paso
   * (p. ej. tras renombrar una imagen: el archivo ya cambió y las rutas no pueden esperar a «Guardar»).
   */
  const commitContent = useCallback(
    (next) => {
      setContent(next);
      return persist(next);
    },
    [persist]
  );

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
      setContent((prev) => normalizeContent(deepMerge(prev, withoutColorMode(data))));
      setStatus("imported");
    },
    []
  );

  const resetContent = useCallback(() => {
    setContent(normalizeContent(deepMerge(defaultContent, siteContent)));
    setStatus("reset");
  }, []);

  const value = useMemo(
    () => ({
      content,
      theme,
      colorMode,
      setColorMode,
      toggleColorMode,
      updateContent,
      saveToDisk,
      commitContent,
      exportJson,
      importJson,
      resetContent,
      status,
      lastSavedAt,
    }),
    [
      content,
      theme,
      colorMode,
      setColorMode,
      toggleColorMode,
      updateContent,
      saveToDisk,
      commitContent,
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
