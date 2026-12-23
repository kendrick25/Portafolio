import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { createCaptcha, type Captcha, type CaptchaResult } from "../../infrastructure/turnstile";
import type { Theme } from "../../../shared/application/theme/defaultTheme";

export interface CaptchaHandle {
  getToken: () => Promise<CaptchaResult>;
  reset: () => void;
}

/**
 * Recuadro de Cloudflare que verifica al visitante, siempre a la vista. Se carga poco antes de
 * llegar al formulario, no al abrir la página, y reserva su alto para que nada salte al aparecer.
 */
export function CaptchaBox({
  ref,
  siteKey,
  colorMode,
  theme,
  error,
  onVerified,
}: {
  ref: Ref<CaptchaHandle>;
  siteKey: string;
  colorMode: "light" | "dark";
  theme: Theme;
  /** Qué falta para poder enviar */
  error?: string;
  onVerified: () => void;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const captchaRef = useRef<Captcha | null>(null);
  const [near, setNear] = useState(false);
  // Siempre la última función, sin repetir la verificación cuando cambia
  const onVerifiedRef = useRef(onVerified);
  useEffect(() => {
    onVerifiedRef.current = onVerified;
  });

  useEffect(() => {
    if (!boxRef.current) return;
    const io = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), {
      rootMargin: "600px 0px",
    });
    io.observe(boxRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!near || !boxRef.current) return;
    const captcha = createCaptcha(boxRef.current, {
      siteKey,
      theme: colorMode,
      onVerified: () => onVerifiedRef.current(),
    });
    captchaRef.current = captcha;
    return () => {
      captchaRef.current = null;
      captcha.remove();
    };
  }, [near, siteKey, colorMode]);

  useImperativeHandle(
    ref,
    () => ({
      getToken: () => captchaRef.current?.getToken() ?? Promise.resolve({ kind: "unavailable" }),
      reset: () => captchaRef.current?.reset(),
    }),
    []
  );

  return (
    <div>
      {/* `color-scheme: light`: con otro esquema, el navegador pinta de blanco el fondo del iframe */}
      <div
        ref={boxRef}
        role="group"
        aria-label="Verificación de seguridad"
        className="min-h-[65px] [color-scheme:light]"
      />
      {error ? (
        <p role="alert" className="mt-2 text-sm font-medium" style={{ color: theme.contact.error }}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
