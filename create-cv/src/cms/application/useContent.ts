// Contexto del contenido: tipos, objeto de contexto y hook (sin componentes: así
// ContentProvider.tsx solo exporta componentes y admite Fast Refresh).
import { createContext, useContext } from "react";
import type { ColorMode } from "../../shared/application/theme/theme";
import type { Theme } from "../../shared/application/theme/defaultTheme";
import type { Content } from "../domain/types";

/** Estado del último guardado / acción del panel */
export type ContentStatus = "idle" | "saving" | "saved" | "error" | "imported" | "reset";

export interface ContentContextValue {
  content: Content;
  /** Lo mismo sin lo oculto: lo que lee la web */
  siteContent: Content;
  /** Tema resuelto (defaultTheme + contenido + modo claro/oscuro) */
  theme: Theme;
  colorMode: ColorMode;
  setColorMode: (mode: ColorMode | string) => void;
  toggleColorMode: () => void;
  /** Función sobre el contenido actual o parche que se fusiona en profundidad */
  updateContent: (updater: ((prev: Content) => Content) | Partial<Content>) => void;
  saveToDisk: () => Promise<boolean>;
  commitContent: (next: Content) => Promise<boolean>;
  exportJson: () => void;
  importJson: (file: File) => Promise<void>;
  resetContent: () => void;
  status: ContentStatus;
  lastSavedAt: Date | null;
}

export const ContentContext = createContext<ContentContextValue | null>(null);

export function useContent(): ContentContextValue {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error("useContent must be used within ContentProvider");
  return ctx;
}

/** Contenido para la web: sin los elementos ni los bloques ocultos en el panel */
export function useSiteContent(): Pick<ContentContextValue, "content" | "theme" | "colorMode" | "toggleColorMode" | "setColorMode"> {
  const { siteContent, theme, colorMode, toggleColorMode, setColorMode } = useContent();
  return { content: siteContent, theme, colorMode, toggleColorMode, setColorMode };
}
