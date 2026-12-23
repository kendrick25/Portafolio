import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { createCaptcha, type Captcha, type CaptchaResult } from "../../infrastructure/turnstile";

export interface CaptchaHandle {
  getToken: () => Promise<CaptchaResult>;
  reset: () => void;
}

/** Hueco del captcha: vacío y sin alto mientras Cloudflare no pida marcar la casilla */
export function CaptchaBox({
  ref,
  siteKey,
  colorMode,
}: {
  ref: Ref<CaptchaHandle>;
  siteKey: string;
  colorMode: "light" | "dark";
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const captchaRef = useRef<Captcha | null>(null);
  const [needsClick, setNeedsClick] = useState(false);

  useEffect(() => {
    if (!boxRef.current) return;
    const captcha = createCaptcha(boxRef.current, {
      siteKey,
      theme: colorMode,
      onNeedsClick: () => setNeedsClick(true),
    });
    captchaRef.current = captcha;
    return () => {
      captchaRef.current = null;
      setNeedsClick(false);
      captcha.remove();
    };
  }, [siteKey, colorMode]);

  useImperativeHandle(
    ref,
    () => ({
      getToken: () => captchaRef.current?.getToken() ?? Promise.resolve({ kind: "unavailable" }),
      reset: () => captchaRef.current?.reset(),
    }),
    []
  );

  return <div ref={boxRef} className={needsClick ? "mb-5" : undefined} />;
}
