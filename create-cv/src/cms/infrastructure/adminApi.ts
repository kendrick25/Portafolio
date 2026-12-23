/**
 * Contrato del API local del panel (/__admin/*, solo `npm run dev`).
 * El header custom obliga a un preflight CORS en peticiones cross-origin,
 * así una página externa no puede escribir en disco vía formulario (CSRF).
 * Lo comparten el cliente y el middleware de vite.config.ts.
 */
export const ADMIN_API_HEADER = "x-admin-request";

/** fetch hacia /__admin/* con el header requerido por el middleware */
export function adminFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set(ADMIN_API_HEADER, "1");
  return fetch(url, { ...init, headers });
}
