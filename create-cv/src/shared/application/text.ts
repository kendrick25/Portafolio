// Limpieza de textos para nombres de archivo, carpetas y búsquedas.

/** «Sánchez» → «Sanchez» */
export const stripAccents = (text: string): string => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Texto como nombre de carpeta o archivo: «Práctica Nº 1» → «practica-n-1» */
export const slugify = (text: string | undefined, maxLength = 48): string =>
  stripAccents(text ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, maxLength)
    .replace(/^-+|-+$/g, "");

/** Nombre de archivo seguro (sin extensión), respetando mayúsculas y «_» */
export const safeFileBase = (name: unknown, maxLength = 48): string =>
  stripAccents(String(name))
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength);

/** Texto de un campo → lista, una por línea. Sin recortar: impediría escribir espacios y saltos */
export const toLines = (text: string): string[] => (text ? text.split("\n") : []);
