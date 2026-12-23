import { Clock } from "lucide-react";
import type { Theme } from "../../../../shared/application/theme/defaultTheme";
import type { ServiceCombo } from "../../../../cms/application";
import { PriceNotice } from "./PriceNotice";
import { QuoteButton } from "./QuoteButton";

export function ComboCard({
  combo,
  theme,
  subject,
  ctaLabel,
  priceNotice,
}: {
  combo: ServiceCombo;
  theme: Theme;
  /** Título de la sección de combos (asunto del formulario) */
  subject: string;
  ctaLabel: string;
  priceNotice?: string;
}) {
  const accent = theme.sectionTitle.to;
  return (
    <article
      className="rounded-xl border p-6 flex flex-col h-full"
      style={{
        borderColor: theme.projects.cardBorder,
        backgroundColor: theme.projects.cardBg,
      }}
    >
      <span
        className="text-sm font-medium mb-1"
        style={{ color: accent }}
      >
        {combo.level}
      </span>
      <h4
        className="mb-3 text-lg font-semibold tracking-tight"
        style={{ color: theme.projects.title }}
      >
        {combo.name}
      </h4>
      <p className="text-sm leading-relaxed mb-3" style={{ color: theme.projects.body }}>
        {combo.ideal}
      </p>
      <p className="text-sm leading-relaxed mb-4 flex-1" style={{ color: theme.projects.body }}>
        {combo.includes}
      </p>
      <p
        className="text-sm mb-4 flex items-center gap-1.5"
        style={{ color: theme.projects.body }}
      >
        <Clock aria-hidden="true" className="size-3.5 shrink-0" />
        {combo.timeline}
      </p>
      <div className="pt-4 border-t" style={{ borderColor: theme.projects.cardBorder }}>
        <p
          className="text-2xl font-semibold tracking-[-0.04em] leading-none tabular-nums"
          style={{ color: theme.projects.title }}
        >
          {combo.price}
        </p>
        <p
          className="text-[13px] mt-2"
          style={{ color: theme.projects.body }}
        >
          {combo.priceNote}
        </p>
        <PriceNotice text={priceNotice} theme={theme} className="mt-4" />
        <QuoteButton label={ctaLabel} subject={subject} plan={combo.name} theme={theme} />
      </div>
    </article>
  );
}
