import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import defaultContent from "../domain/defaultContent";
import { normalizeContent, normalizeNav, withoutColorMode } from "../domain/normalizeContent";
import type { ContentStore } from "../domain/ports";
import { publicContent } from "../domain/visibility";
import type { Content } from "../domain/types";
import { deepMerge } from "../../shared/application/object";
import { resolveTheme, type ColorMode } from "../../shared/application/theme/theme";
import { paintDirection, readThemePaint } from "../../shared/application/theme/themePaint";
import { ContentContext, type ContentContextValue, type ContentStatus } from "./useContent";

/** Ajustes ya resueltos para un cambio de modo: con una sola dirección */
type PaintSettings = ReturnType<typeof readThemePaint> & { direction: ReturnType<typeof paintDirection> };

function loadInitial(store: ContentStore): Content {
  const draft = store.readDraft();
  // Un borrador completo ya contiene el disco con los cambios: fusionarlo sobre el disco
  // resucitaría lo que se quitó (p. ej. un encuadre restablecido), porque deepMerge no borra
  // claves. Solo se rellena con los valores por defecto de campos nuevos.
  if (draft?.full) return normalizeContent(deepMerge(defaultContent, draft.content));
  const base = deepMerge(defaultContent, store.saved());
  return normalizeContent(draft ? deepMerge(base, draft.content) : base);
}

export function ContentProvider({
  store,
  paintTheme,
  children,
}: {
  store: ContentStore;
  /** Aplica el cambio de modo claro / oscuro con su animación */
  paintTheme: (apply: () => void, paint: PaintSettings) => void;
  children: ReactNode;
}) {
  const [content, setContent] = useState<Content>(() => loadInitial(store));
  const [colorMode, setColorModeState] = useState<ColorMode>(store.readColorMode);
  const [status, setStatus] = useState<ContentStatus>("idle");
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  useEffect(() => {
    const toSave = { ...content };
    if (toSave.nav) toSave.nav = normalizeNav(toSave.nav);
    store.writeDraft(toSave);
  }, [store, content]);

  const updateContent = useCallback<ContentContextValue["updateContent"]>((updater) => {
    setContent((prev) =>
      typeof updater === "function" ? updater(prev) : deepMerge(prev, updater)
    );
  }, []);

  /** Modo pedido por última vez: el pintado aplica el estado un instante después del clic */
  const modeRef = useRef(colorMode);
  const paintRef = useRef(content.themePaint);
  useLayoutEffect(() => {
    paintRef.current = content.themePaint;
  });

  /** Cambia dark ↔ light (solo en este navegador; no forma parte del contenido) */
  const setColorMode = useCallback((mode: ColorMode | string) => {
    const next: ColorMode = mode === "light" ? "light" : "dark";
    if (next === modeRef.current) return;
    modeRef.current = next;
    store.storeColorMode(next);
    const paint = readThemePaint(paintRef.current);
    const apply = () => setColorModeState(next);
    if (paint.enabled) {
      paintTheme(apply, {
        ...paint,
        direction: paintDirection(paint, next),
      });
    } else apply();
  }, [store, paintTheme]);

  const toggleColorMode = useCallback(() => {
    setColorMode(modeRef.current === "light" ? "dark" : "light");
  }, [setColorMode]);

  /** Tema resuelto una sola vez por cambio (antes: deepMerge + clone en ~20 componentes por render) */
  const theme = useMemo(
    () => resolveTheme(content.theme, colorMode),
    [content.theme, colorMode]
  );

  const siteContent = useMemo(() => publicContent(content), [content]);

  const persist = useCallback(async (data: Content): Promise<boolean> => {
    setStatus("saving");
    try {
      const payload = { ...data };
      if (payload.nav) payload.nav = normalizeNav(payload.nav);
      await store.save(payload);
      setLastSavedAt(new Date());
      setStatus("saved");
      return true;
    } catch (err) {
      setStatus("error");
      console.error(err);
      return false;
    }
  }, [store]);

  const saveToDisk = useCallback(() => persist(content), [persist, content]);

  /**
   * Aplica un contenido completo y lo guarda en disco en el mismo paso
   * (p. ej. tras renombrar una imagen: el archivo ya cambió y las rutas no pueden esperar a «Guardar»).
   */
  const commitContent = useCallback(
    (next: Content) => {
      setContent(next);
      return persist(next);
    },
    [persist]
  );

  const exportJson = useCallback(() => store.download(content), [store, content]);

  const importJson = useCallback(
    async (file: File) => {
      const text = await file.text();
      const data = JSON.parse(text);
      setContent((prev) => normalizeContent(deepMerge(prev, withoutColorMode(data))));
      setStatus("imported");
    },
    []
  );

  const resetContent = useCallback(() => {
    setContent(normalizeContent(deepMerge(defaultContent, store.saved())));
    setStatus("reset");
  }, [store]);

  const value = useMemo<ContentContextValue>(
    () => ({
      content,
      siteContent,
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
      siteContent,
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
