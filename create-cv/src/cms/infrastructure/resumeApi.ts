// Currículum: datos y PDF a través del API local del panel (curriculum/ en disco).
import { adminFetch, adminJson, jsonBody } from "./adminApi";

const API = "/__admin/resume";

export const resumeApi = <T>(path = "", method = "GET", body?: unknown): Promise<T> =>
  adminJson<T>(API + path, body === undefined ? { method } : jsonBody(method, body));

export async function resumePdfFile(name: string): Promise<Blob> {
  const res = await adminFetch(`${API}/pdfs/file?name=${encodeURIComponent(name)}`);
  if (!res.ok) throw new Error("El PDF ya no existe");
  return res.blob();
}
