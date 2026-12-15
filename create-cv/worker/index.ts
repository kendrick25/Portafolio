// Entrada del Worker (wrangler.jsonc → "main").
// Los estáticos de dist/ los sirve Cloudflare sin ejecutar este código;
// solo /api/* llega aquí (assets.run_worker_first en wrangler.jsonc).

import { handleContact, type ContactEnv } from "./contact";

/** Entorno del Worker: estáticos (binding ASSETS) + secretos EMAILJS_* */
type Env = ContactEnv & { ASSETS: { fetch: typeof fetch } };

const json = (body: unknown, status: number, headers?: Record<string, string>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
  });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === "/api/contact") {
      if (request.method !== "POST") {
        return json({ ok: false, error: "method_not_allowed" }, 405, { Allow: "POST" });
      }
      return handleContact(request, env);
    }

    if (pathname.startsWith("/api/")) {
      return json({ ok: false, error: "not_found" }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};
