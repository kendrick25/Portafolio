import type { Theme } from "../../shared/application/theme/defaultTheme";
import type { ContentPath } from "./contentProps";

// Tab Tema: presets de temporada + temas guardados + grupos de colores

/** Escribe un color en una ruta del tema (["home", "ctaPrimary", "bg"]) */
export type SetTheme = (path: ContentPath, value: string) => void;

/** Reemplaza el tema completo (presets / temas guardados) */
export type ApplyFullTheme = (theme: Theme) => void;
