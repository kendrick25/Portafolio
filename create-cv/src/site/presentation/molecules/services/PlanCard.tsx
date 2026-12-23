import { Check } from "lucide-react";
import { withAlpha } from "../../../../shared/application/theme/colorUtils";
import type { Theme } from "../../../../shared/application/theme/defaultTheme";
import type { ServicePlan } from "../../../../cms/application";
import { PriceNotice } from "./PriceNotice";
import { QuoteButton } from "./QuoteButton";

export function PlanCard({
  plan,
  theme,
  idealLabel,
  subject,
  ctaLabel,
  priceNotice,
}: {
  plan: ServicePlan;
  theme: Theme;
  idealLabel: string;
  /** Título del servicio (asunto del formulario de contacto) */
  subject: string;
  ctaLabel: string;
  priceNotice?: string;
}) {
  const accent = theme.sectionTitle.to;
  const featured = Boolean(plan.featured);
  return (
    <article
      className="relative rounded-xl border p-6 flex flex-col h-full"
      style={{
        borderColor: featured ? accent : theme.projects.cardBorder,
        backgroundColor: theme.projects.cardBg,
        boxShadow: featured ? `0 0 0 1px ${accent}, 0 0 36px ${withAlpha(accent, 0.09)}` : undefined,
      }}
    >
      {featured && (
        <span
          className="absolute -top-3 left-5 text-xs font-medium px-2.5 py-0.5 rounded-full"
          style={{
            color: theme.page.background,
            backgroundColor: accent,
          }}
        >
          Destacado
        </span>
      )}

      <h4
        className="text-base font-medium mb-3"
        style={{ color: theme.projects.body }}
      >
        {plan.name}
      </h4>

      {/* Precio destacado */}
      <div className="mb-1">
        <p
          className="text-3xl font-semibold tracking-[-0.04em] leading-none tabular-nums"
          style={{ color: theme.projects.title }}
        >
          {plan.price}
        </p>
        {plan.priceNote && (
          <p className="text-[13px] mt-2" style={{ color: theme.projects.body }}>
            {plan.priceNote}
          </p>
        )}
      </div>

      <p
        className="text-sm mt-3 mb-4 leading-relaxed"
        style={{ color: theme.projects.body }}
      >
        <strong style={{ color: theme.projects.title }}>{idealLabel}: </strong>
        {plan.ideal}
      </p>
      <ul className="space-y-2 text-sm flex-1">
        {plan.features?.map((f, i) => (
          <li key={i} className="flex gap-2">
            <Check
              aria-hidden="true"
              className="size-4 mt-0.5 shrink-0"
              style={{ color: accent }}
            />
            <span style={{ color: theme.projects.body }}>
              <strong style={{ color: theme.projects.title }}>{f.label}: </strong>
              {f.value}
            </span>
          </li>
        ))}
      </ul>

      <PriceNotice text={priceNotice} theme={theme} className="mt-6" />
      <QuoteButton label={ctaLabel} subject={subject} plan={plan.name} theme={theme} featured={featured} />
    </article>
  );
}
