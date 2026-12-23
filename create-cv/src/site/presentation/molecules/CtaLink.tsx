import type { AnchorHTMLAttributes } from "react";

/** Colores de un CTA (theme.home.ctaPrimary / ctaSecondary) */
export interface CtaTokens {
  bg: string;
  text: string;
  border: string;
  hoverBg: string;
  hoverText?: string;
}

const SIZES = {
  lg: "min-h-12 gap-2 px-6 text-[15px]",
  sm: "min-h-10 gap-1.5 px-4 text-sm",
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
    className={`relative inline-flex items-center justify-center rounded-full border font-medium transition-[transform,background-color,color] duration-150 [background-color:var(--cta-bg)] [color:var(--cta-text)] hover:[background-color:var(--cta-hbg)] hover:[color:var(--cta-htext)] focus-visible:[background-color:var(--cta-hbg)] focus-visible:[color:var(--cta-htext)] active:scale-[0.97] ${SIZES[size]} ${className}`}
    style={{
      "--cta-bg": tokens.bg,
      "--cta-text": tokens.text,
      "--cta-hbg": tokens.hoverBg,
      "--cta-htext": tokens.hoverText || tokens.text,
      borderColor: tokens.border,
      ...style,
    }}
  >
    {children}
  </a>
);
