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

/** Igual, para respuestas JSON: lanza el mensaje del servidor si falla */
export async function adminJson<T = Record<string, unknown>>(url: string, init?: RequestInit): Promise<T> {
  const res = await adminFetch(url, init);
  const data = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok || data === null) throw new Error(data?.error || `Error ${res.status}`);
  return data;
}

/** Opciones de fetch para enviar un objeto como JSON */
export const jsonBody = (method: string, data: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});
