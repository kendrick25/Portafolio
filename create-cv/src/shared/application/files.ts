// Nombres y tamaños de archivo.
const MB = 1024 * 1024;

/** Último tramo de una ruta: «/images/cv/foto.png» → «foto.png» */
export const fileName = (path: string): string => path.split("/").pop() ?? "";

/** «foto.png» → ["foto", ".png"] */
export const splitExtension = (name: string): [string, string] => {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
};

/** 1536 → «2 KB» · 27262976 → «26.0 MB» */
export const formatBytes = (bytes: number): string =>
  bytes >= MB ? `${(bytes / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
