// Contenido en disco (siteContent.json), borradores y modo de color en este navegador.
import type { ContentDraft, ContentStore } from "../domain/ports";
import { adminFetch } from "./adminApi";
import siteContent from "./siteContent.json";

const DRAFT_KEY = "portafolio-content-draft-v2";
/** v1 guardaba el snapshot completo sin versión: tapaba el contenido desplegado */
const LEGACY_DRAFT_KEY = "portafolio-content-v1";
const MODE_KEY = "portafolio-color-mode";
/** Borradores solo para el panel local; en producción manda siteContent.json */
const DRAFTS_ENABLED = import.meta.env.DEV;

/** Hash djb2 del JSON en disco: invalida borradores hechos sobre otra versión */
function fingerprint(text: string): string {
  let hash = 5381;
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
  }
  return (hash >>> 0).toString(36);
}

/**
 * Contenido en disco (siteContent.json) y su huella. «Guardar» escribe el archivo sin
 * recargar la página, así que se actualizan aquí: el módulo importado sigue siendo el
 * de la carga y los borradores deben apuntar a lo que habrá en disco al recargar.
 */
let diskContent: unknown = siteContent;
let diskFingerprint = fingerprint(JSON.stringify(siteContent));

/**
 * Borrador del panel. `full`: copia completa hecha sobre el disco actual (misma huella);
 * si no, es un borrador antiguo y parcial que se fusiona sobre lo guardado.
 */
function readDraft(): ContentDraft | null {
  try {
    const legacy = localStorage.getItem(LEGACY_DRAFT_KEY);
    if (legacy !== null) {
      localStorage.removeItem(LEGACY_DRAFT_KEY);
      // En DEV se adopta una vez para no perder ediciones sin guardar
      if (DRAFTS_ENABLED && localStorage.getItem(DRAFT_KEY) === null) {
        return { content: JSON.parse(legacy), full: false };
      }
    }
    if (!DRAFTS_ENABLED) return null;
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const { base, content } = JSON.parse(raw);
    return base === diskFingerprint ? { content, full: true } : null;
  } catch {
    return null; // borrador corrupto o storage bloqueado
  }
}

function writeDraft(content: unknown): void {
  if (!DRAFTS_ENABLED) return;
  try {
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ base: diskFingerprint, content })
    );
  } catch {
    /* quota */
  }
}

/** Tras guardar: el borrador actual (con lo editado mientras se guardaba) pasa a la nueva base */
function resignDraft(): void {
  if (!DRAFTS_ENABLED) return;
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) writeDraft(JSON.parse(raw).content);
  } catch {
    /* borrador corrupto o storage bloqueado */
  }
}

function readColorMode(): "light" | "dark" {
  try {
    const mode = localStorage.getItem(MODE_KEY);
    if (mode === "light" || mode === "dark") return mode;
  } catch {
    /* storage bloqueado */
  }
  return window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function storeColorMode(mode: "light" | "dark"): void {
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    /* storage bloqueado */
  }
}

async function save(content: unknown): Promise<void> {
  const res = await adminFetch("/__admin/content", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(content, null, 2),
  });
  if (!res.ok) throw new Error(await res.text());
  // Lo guardado pasa a ser la base: el borrador se re-firma con la nueva huella
  diskContent = JSON.parse(JSON.stringify(content));
  diskFingerprint = fingerprint(JSON.stringify(diskContent));
  resignDraft();
}

function download(content: unknown): void {
  const url = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "portafolio-content.json";
  a.click();
  URL.revokeObjectURL(url);
}

export const contentStore: ContentStore = {
  saved: () => diskContent,
  save,
  readDraft,
  writeDraft,
  readColorMode,
  storeColorMode,
  download,
};
