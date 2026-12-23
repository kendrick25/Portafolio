/**
 * Turnstile (el captcha de Cloudflare) en el navegador. La clave del sitio es pública; el token
 * que da solo vale si el Worker lo comprueba con la secreta (worker/turnstile.ts).
 * https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/
 */

interface TurnstileOptions {
  sitekey: string;
  theme: "light" | "dark";
  size: "flexible" | "compact";
  appearance: "interaction-only";
  language: string;
  "response-field": boolean;
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": (code: string) => boolean;
  "unsupported-callback": () => void;
  "before-interactive-callback": () => void;
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileOptions) => string | undefined;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/** Debe cargarse de esta dirección exacta: Cloudflare no admite copias propias */
const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** Ancho mínimo del recuadro normal; en menos espacio va el compacto */
const FLEXIBLE_MIN_WIDTH = 300;
/** Lo que espera un envío a que termine la comprobación */
const TOKEN_TIMEOUT_MS = 12_000;

let loading: Promise<TurnstileApi> | null = null;

function loadTurnstile(): Promise<TurnstileApi> {
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    const fail = () => {
      script.remove();
      loading = null; // el siguiente intento vuelve a pedirlo
      reject(new Error("turnstile_unavailable"));
    };
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : fail());
    script.onerror = fail;
    document.head.append(script);
  });
  return loading;
}

/**
 * - `token`: comprobado; vale para un solo envío.
 * - `needsClick`: Cloudflare pide marcar la casilla, que ya está a la vista.
 * - `unavailable`: no cargó o no responde; decide el servidor.
 */
export type CaptchaResult = { kind: "token"; token: string } | { kind: "needsClick" } | { kind: "unavailable" };

export interface Captcha {
  getToken: () => Promise<CaptchaResult>;
  /** Pide un token nuevo: cada uno sirve para un solo envío */
  reset: () => void;
  remove: () => void;
}

/** Empieza la comprobación en `container`; no se ve nada salvo que haga falta marcar la casilla */
export function createCaptcha(
  container: HTMLElement,
  { siteKey, theme, onNeedsClick }: { siteKey: string; theme: "light" | "dark"; onNeedsClick: () => void }
): Captcha {
  let api: TurnstileApi | null = null;
  let widgetId: string | undefined;
  let rendering = false;
  let removed = false;
  let result: CaptchaResult | null = null;
  let waiting: ((value: CaptchaResult) => void)[] = [];

  const settle = (value: CaptchaResult) => {
    result = value;
    waiting.forEach((resolve) => resolve(value));
    waiting = [];
  };

  const render = async () => {
    if (rendering) return;
    rendering = true;
    try {
      api = await loadTurnstile();
      if (removed) return;
      widgetId = api.render(container, {
        sitekey: siteKey,
        theme,
        size: container.clientWidth < FLEXIBLE_MIN_WIDTH ? "compact" : "flexible",
        appearance: "interaction-only",
        language: "es",
        "response-field": false,
        callback: (token) => settle({ kind: "token", token }),
        // Caduca a los 5 minutos y Turnstile pide otro solo
        "expired-callback": () => {
          result = null;
        },
        "error-callback": (code) => {
          console.warn("[contacto] Turnstile:", code);
          settle({ kind: "unavailable" });
          return true; // ya avisado; Turnstile sigue reintentando por su cuenta
        },
        "unsupported-callback": () => settle({ kind: "unavailable" }),
        "before-interactive-callback": () => {
          onNeedsClick();
          settle({ kind: "needsClick" });
        },
      });
    } catch {
      settle({ kind: "unavailable" });
    } finally {
      rendering = false;
    }
  };
  void render();

  return {
    getToken: () => {
      if (result) return Promise.resolve(result);
      return new Promise((resolve) => {
        waiting.push(resolve);
        setTimeout(() => resolve({ kind: "unavailable" }), TOKEN_TIMEOUT_MS);
      });
    },
    reset: () => {
      result = null;
      if (api && widgetId) api.reset(widgetId);
      else void render();
    },
    remove: () => {
      removed = true;
      settle({ kind: "unavailable" });
      if (api && widgetId) api.remove(widgetId);
    },
  };
}
