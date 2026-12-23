import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { createCaptcha, type Captcha, type CaptchaResult } from "../../infrastructure/turnstile";
import type { Theme } from "../../../shared/application/theme/defaultTheme";
import { RoundCheck } from "./RoundCheck";

export interface CaptchaHandle {
  /** `unchecked`: el visitante aún no marcó la casilla */
  getToken: () => Promise<CaptchaResult | { kind: "unchecked" }>;
  reset: () => void;
}

/**
 * Verificación obligatoria antes de enviar. El visitante marca la casilla y en su lugar aparece
 * el recuadro de Cloudflare, que lo verifica; hasta entonces no se carga nada de Cloudflare.
 */
export function CaptchaBox({
  ref,
  id,
  label,
  siteKey,
  colorMode,
  theme,
  error,
  onProgress,
  onBlocked,
}: {
  ref: Ref<CaptchaHandle>;
  /** id de la casilla; el del error es `${id}-error` */
  id: string;
  label: string;
  siteKey: string;
  colorMode: "light" | "dark";
  theme: Theme;
  /** Qué falta para poder enviar */
  error?: string;
  /** Marcó la casilla o ya quedó verificado: el aviso anterior sobra */
  onProgress: () => void;
  /** No se pudo cargar: la casilla vuelve a quedar sin marcar */
  onBlocked: () => void;
}) {
  const t = theme.contact;
  const boxRef = useRef<HTMLDivElement>(null);
  const captchaRef = useRef<Captcha | null>(null);
  const [checked, setChecked] = useState(false);
  // Siempre las últimas funciones, sin repetir la verificación cuando cambian
  const callbacks = useRef({ onProgress, onBlocked });
  useEffect(() => {
    callbacks.current = { onProgress, onBlocked };
  });

  useEffect(() => {
    if (!checked || !boxRef.current) return;
    // La casilla marcada ya no existe: el foco pasa al recuadro que ocupa su lugar
    boxRef.current.focus({ preventScroll: true });
    const captcha = createCaptcha(boxRef.current, {
      siteKey,
      theme: colorMode,
      onVerified: () => callbacks.current.onProgress(),
      onBlocked: () => {
        setChecked(false);
        callbacks.current.onBlocked();
      },
    });
    captchaRef.current = captcha;
    return () => {
      captchaRef.current = null;
      captcha.remove();
    };
  }, [checked, siteKey, colorMode]);

  useImperativeHandle(
    ref,
    () => ({
      getToken: () => captchaRef.current?.getToken() ?? Promise.resolve({ kind: "unchecked" }),
      reset: () => captchaRef.current?.reset(),
    }),
    []
  );

  return (
    <div>
      {checked ? (
        // `color-scheme: light`: con otro esquema, el navegador pinta de blanco el fondo del iframe
        <div
          ref={boxRef}
          role="group"
          aria-label={label}
          tabIndex={-1}
          className="min-h-[65px] outline-none [color-scheme:light]"
        />
      ) : (
        <div
          className="flex min-h-[65px] items-center rounded-lg border px-4"
          style={{ borderColor: error ? t.error : t.inputBorder, backgroundColor: t.inputBg }}
        >
          <RoundCheck
            id={id}
            checked={false}
            onChange={() => {
              setChecked(true);
              onProgress();
            }}
            accent={t.buttonBg}
            border={t.inputBorder}
            mark={t.buttonText}
          >
            <label htmlFor={id} className="cursor-pointer font-medium" style={{ color: t.inputText }}>
              {label}
            </label>
          </RoundCheck>
        </div>
      )}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm font-medium" style={{ color: t.error }}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
