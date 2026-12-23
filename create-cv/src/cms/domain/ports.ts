// Lo que el contexto CMS necesita del exterior. Lo implementa `infrastructure/`
// y se conecta en App.tsx; `application/` solo conoce estos contratos.
import type { LibraryMove } from "./libraryFolders";

/** Archivo de la biblioteca de medios */
export interface LibraryFile {
  src: string;
  size: number;
}

export interface LibraryStore {
  /** Rutas públicas de los archivos que existen */
  list: () => Promise<string[]>;
  move: (moves: LibraryMove[]) => Promise<void>;
}

/** Borrador del panel. `full`: copia completa del contenido guardado; si no, parche antiguo */
export interface ContentDraft {
  content: unknown;
  full: boolean;
}

export interface ContentStore {
  /** Último contenido guardado en disco */
  saved: () => unknown;
  /** Guarda en disco; el borrador vigente pasa a partir de lo guardado */
  save: (content: unknown) => Promise<void>;
  readDraft: () => ContentDraft | null;
  writeDraft: (content: unknown) => void;
  /** Modo elegido por el visitante o, si no eligió, el de su sistema */
  readColorMode: () => "light" | "dark";
  storeColorMode: (mode: "light" | "dark") => void;
  /** Descarga el contenido como archivo JSON */
  download: (content: unknown) => void;
}
