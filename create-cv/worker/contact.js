// POST /api/contact · Cloudflare Worker · proxy servidor → EmailJS
// -----------------------------------------------------------------------------
// El navegador NUNCA ve las claves de EmailJS: el formulario solo hace
//   fetch("/api/contact", { method: "POST", body: JSON.stringify({ name, email, phone, subject, plan, message, acceptTerms, acceptPrivacy }) })
// y el Worker (edge de Cloudflare, entrada en worker/index.js) firma la petición
// a la API REST de EmailJS con los secretos EMAILJS_* del entorno.
//
// Variables (nunca en el repo):
//   - Local:      create-cv/.dev.vars (plantilla: .dev.vars.example); la leen
//                 `npm run dev` (vite.config.js) y `wrangler dev`
//   - Producción: secretos del Worker → `npx wrangler secret put EMAILJS_PRIVATE_KEY` (×4)
//                 o panel: Workers & Pages → <worker> → Settings → Variables and Secrets
//
// Patrón de MILORD CONSTRUCTIONS (src/lib/server/functions/api/contact.ts),
// sin D1: sin rate-limit persistente ni registro de mensajes.
// -----------------------------------------------------------------------------

import {
  CONTACT_HONEYPOT,
  contactPlans,
  contactSubjects,
  validateContact,
} from "../src/site/domain/contactForm.js";
import siteContent from "../src/cms/infrastructure/siteContent.json" with { type: "json" };

/** Asuntos y planes válidos = servicios publicados en el contenido desplegado */
const SUBJECTS = contactSubjects(siteContent.services);
const PLANS = contactPlans(siteContent.services);

/** Fecha y hora de recepción, hora de Panamá: {{time}} de la plantilla */
const formatReceivedAt = (date = new Date()) =>
  new Intl.DateTimeFormat("es-PA", {
    timeZone: "America/Panama",
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);

const EMAILJS_ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";
const MAX_BODY_BYTES = 16 * 1024;

function json(body, status, headers) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
  });
}

const env_ = (env, key) => (typeof env?.[key] === "string" ? env[key].trim() : "");

/** Si el navegador envía Origin, debe ser este mismo sitio */
function isSameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

/**
 * Lógica completa del endpoint (reutilizada por el servidor de Vite en desarrollo).
 * @param {Request} request
 * @param {Record<string, string | undefined>} env
 * @param {{ fetchImpl?: typeof fetch }} [deps]
 * @returns {Promise<Response>}
 */
export async function handleContact(request, env, { fetchImpl = fetch } = {}) {
  if (!isSameOrigin(request)) return json({ ok: false, error: "forbidden" }, 403);

  if (!(request.headers.get("content-type") || "").includes("application/json")) {
    return json({ ok: false, error: "unsupported_media_type" }, 415);
  }
  if (Number(request.headers.get("content-length") || "0") > MAX_BODY_BYTES) {
    return json({ ok: false, error: "payload_too_large" }, 413);
  }

  let payload;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return json({ ok: false, error: "payload_too_large" }, 413);
    }
    payload = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: "invalid_json" }, 400);
  }

  // Honeypot: un bot rellena el campo oculto. 200 sin enviar, para no darle pistas.
  if (typeof payload?.[CONTACT_HONEYPOT] === "string" && payload[CONTACT_HONEYPOT].trim()) {
    return json({ ok: true }, 200);
  }

  const parsed = validateContact(payload, { subjects: SUBJECTS, plans: PLANS });
  if (!parsed.ok) return json({ ok: false, error: parsed.error }, 400);

  const service_id = env_(env, "EMAILJS_SERVICE_ID");
  const template_id = env_(env, "EMAILJS_TEMPLATE_ID");
  const user_id = env_(env, "EMAILJS_PUBLIC_KEY");
  const accessToken = env_(env, "EMAILJS_PRIVATE_KEY");
  if (!service_id || !template_id || !user_id || !accessToken) {
    console.error("[api/contact] EmailJS sin configurar: faltan variables EMAILJS_*");
    return json({ ok: false, error: "email_not_configured" }, 500);
  }

  try {
    const res = await fetchImpl(EMAILJS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id,
        template_id,
        user_id,
        accessToken,
        // Solo campos validados; nombres = variables de la plantilla de EmailJS
        template_params: {
          name: parsed.value.name,
          email: parsed.value.email,
          phone: parsed.value.phone || "-",
          // «SOLICITUD DE {{subject}}» ya muestra el plan sin tocar la plantilla
          subject: [parsed.value.subject, parsed.value.plan].filter(Boolean).join(" — ").toUpperCase(),
          plan: parsed.value.plan || "-",
          message: parsed.value.message,
          time: formatReceivedAt(),
        },
      }),
    });
    if (!res.ok) {
      // El detalle de EmailJS se registra en el servidor, nunca se devuelve al cliente
      const detail = await res.text().catch(() => "");
      console.error(`[api/contact] EmailJS respondió ${res.status}: ${detail}`);
      return json({ ok: false, error: "email_send_failed" }, 502);
    }
  } catch (err) {
    console.error("[api/contact] error de red hacia EmailJS:", err);
    return json({ ok: false, error: "email_send_failed" }, 502);
  }

  return json({ ok: true }, 200);
}

