import type { Content } from "../domain/types";

/** Ruta dentro del contenido: claves de objeto e índices de lista */
export type ContentPath = (string | number)[];

/** Escribe un valor en una ruta del contenido (ver updatePath) */
export type SetPath = (path: ContentPath, value: unknown) => void;

/** Props de las pestañas del panel que editan el contenido */
export interface PanelProps {
  content: Content;
  set: SetPath;
}
