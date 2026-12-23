import type { CSSProperties } from "react";
import { useSiteContent } from "../../../../cms/application";
import { selectContactPlan } from "../../navigate";
import { hasTarget } from "../../../domain/sectionOrder";
import type { Theme } from "../../../../shared/application/theme/defaultTheme";

/** Botón «Cotizar»: contorno; relleno solo en el plan destacado (un CTA principal por fila) */
const QUOTE_BUTTON =
  "w-full min-h-11 rounded-full border text-sm font-medium transition-[background-color,transform] duration-150 [background-color:var(--b)] [color:var(--c)] hover:[background-color:var(--bh)] hover:[color:var(--ch)] active:scale-[0.98]";

const quoteStyle = (theme: Theme, primary = false): CSSProperties => {
  const cta = primary ? theme.home.ctaPrimary : theme.home.ctaSecondary;
  return {
    borderColor: cta.border,
    "--b": cta.bg,
    "--bh": cta.hoverBg,
    "--c": cta.text,
    "--ch": cta.hoverText,
  };
};

/** Lleva al formulario con el plan elegido; sin sección de contacto no hay a dónde ir */
export function QuoteButton({
  label,
  subject,
  plan,
  theme,
  featured = false,
}: {
  label: string;
  subject: string;
  plan: string;
  theme: Theme;
  featured?: boolean;
}) {
  const { content } = useSiteContent();
  if (!hasTarget(content, "#contact")) return null;
  return (
    <button
      type="button"
      onClick={() => selectContactPlan(subject, plan)}
      className={`mt-4 ${QUOTE_BUTTON}`}
      style={quoteStyle(theme, featured)}
    >
      {label}
    </button>
  );
}
