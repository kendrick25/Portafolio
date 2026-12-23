// Estilos, tipos y etiquetas que comparten las piezas de la Biblioteca.
import { LIBRARY_PREFIX } from "../domain/mediaLibrary";
import type { ContentContextValue } from "../application";

/** Lo que el panel necesita del contexto del contenido */
export type ContentAccess = Pick<ContentContextValue, "content" | "updateContent" | "commitContent"> & {
  /** Abre la pestaña del panel que edita una sección */
  onOpenTab: (tab: string) => void;
};

const btn =
  "inline-flex items-center gap-1.5 text-xs px-2.5 py-2 rounded border min-h-9 transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400";

export const btnNeutral = `${btn} border-white/10 bg-white/5 text-gray-200 enabled:hover:border-cyan-400/50 enabled:hover:text-cyan-200`;

export const btnDanger = `${btn} border-white/10 bg-white/5 text-gray-300 enabled:hover:border-red-400/50 enabled:hover:text-red-300`;

/** Carpeta dentro de public/images, para mostrarla */
export const folderOf = (src: string) => src.slice(LIBRARY_PREFIX.length).split("/").slice(0, -1).join("/") || "(raíz)";
