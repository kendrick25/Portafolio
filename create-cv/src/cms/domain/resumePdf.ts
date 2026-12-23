/** PDF de currículum que administra el panel */
export interface ResumePdf {
  name: string;
  /** generated: hecho desde el panel (curriculum/pdf); uploaded: subido a public/images/cv */
  origin: "generated" | "uploaded";
  size: number;
  /** Fecha en ms */
  modified: number;
  /** 0 = no se pudo contar */
  pages: number;
}

/** Ruta pública de un PDF una vez publicado */
export const resumeHref = (name: string): string => `/images/cv/${name}`;
