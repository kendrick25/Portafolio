import type { AnchorHTMLAttributes } from "react";
import { glowShadow } from "../../../shared/application/theme/styleHelpers";

/** Colores de un CTA (theme.home.ctaPrimary / ctaSecondary) */
export interface CtaTokens {
  bg: string;
  text: string;
  border: string;
  hoverBg: string;
  hoverText?: string;
}

const SIZES = {
  lg: "min-h-11 gap-2 px-6 py-3",
  sm: "min-h-10 gap-1.5 px-4 py-2 text-sm",
};

/**
 * Botón-enlace con los colores normal/hover del tema (panel local → Tema → Inicio)
 * vía variables CSS. Lo usan los CTA del hero y los enlaces del header marcados como botón.
 */
export const CtaLink = ({
  tokens,
  size = "lg",
  className = "",
  style,
  children,
  ...anchor
}: { tokens: CtaTokens; size?: keyof typeof SIZES } & AnchorHTMLAttributes<HTMLAnchorElement>) => (
  <a
    {...anchor}
    className={`relative inline-flex items-center overflow-hidden rounded border font-medium transition-[transform,box-shadow,background-color,color] duration-150 [background-color:var(--cta-bg)] [color:var(--cta-text)] hover:-translate-y-0.5 hover:[background-color:var(--cta-hbg)] hover:[color:var(--cta-htext)] hover:[box-shadow:var(--cta-glow)] focus-visible:[background-color:var(--cta-hbg)] focus-visible:[color:var(--cta-htext)] focus-visible:outline-2 focus-visible:outline-offset-2 active:translate-y-0 ${SIZES[size]} ${className}`}
    style={{
      "--cta-bg": tokens.bg,
      "--cta-text": tokens.text,
      "--cta-hbg": tokens.hoverBg,
      "--cta-htext": tokens.hoverText || tokens.text,
      "--cta-glow": glowShadow(tokens.bg).boxShadow,
      borderColor: tokens.border,
      ...style,
    }}
  >
    {children}
  </a>
);
