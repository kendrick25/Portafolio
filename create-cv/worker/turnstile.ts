// Comprobación del captcha (Turnstile) en el servidor: sin ella, el token del navegador no
// demuestra nada. https://developers.cloudflare.com/turnstile/get-started/server-side-validation/

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TIMEOUT_MS = 10_000;
/** Largo máximo de un token según la documentación */
const MAX_TOKEN = 2048;

export type CaptchaError = "captcha_required" | "captcha_failed" | "captcha_unavailable";

/** `null` = comprobado. El token vale para un solo envío y caduca a los 5 minutos. */
export async function verifyCaptcha(
  token: unknown,
  { secret, ip, fetchImpl }: { secret: string; ip: string | null; fetchImpl: typeof fetch }
): Promise<CaptchaError | null> {
  if (typeof token !== "string" || !token) return "captcha_required";
  if (token.length > MAX_TOKEN) return "captcha_failed";

  try {
    const res = await fetchImpl(SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, response: token, ...(ip ? { remoteip: ip } : {}) }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (data.success === true) return null;

    const codes = data["error-codes"] ?? [];
    console.error("[api/contact] Turnstile rechazó el token:", codes.join(", ") || res.status);
    // Clave secreta mal puesta o fallo de Cloudflare: no es culpa del visitante
    const ours = codes.some((code) => code.endsWith("-input-secret") || code === "internal-error");
    return ours ? "captcha_unavailable" : "captcha_failed";
  } catch (err) {
    console.error("[api/contact] error de red hacia Turnstile:", err);
    return "captcha_unavailable";
  }
}
