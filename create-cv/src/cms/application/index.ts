/**
 * Contrato público del contexto CMS: lo único que otros contextos (site) importan.
 */
export { ContentProvider } from "./ContentProvider";
export { useContent } from "./useContent";
export type { ContentContextValue, ContentStatus } from "./useContent";
export { SERVICE_INFO_GROUPS } from "../domain/servicesInfo";
