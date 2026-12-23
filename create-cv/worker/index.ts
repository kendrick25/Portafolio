// Entrada del Worker (wrangler.jsonc → "main").
// Los estáticos de dist/ los sirve Cloudflare sin ejecutar este código;
// solo /api/* y los vídeos llegan aquí (assets.run_worker_first en wrangler.jsonc).

import { isVideoSrc } from "../src/shared/application/media";
import { handleContact, type ContactEnv } from "./contact";
import { withRange } from "./video";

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

    const asset = await env.ASSETS.fetch(request);
    return isVideoSrc(pathname) ? withRange(request, asset) : asset;
  },
};
