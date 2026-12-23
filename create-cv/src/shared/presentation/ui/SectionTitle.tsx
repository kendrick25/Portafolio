import type { ReactNode } from "react";
import { getIcon } from "../icons/IconRegistry";
import type { Theme } from "../../application/theme/defaultTheme";

/**
 * Cabecera de sección: título a la izquierda con su icono en el acento del tema.
 * `lead`: bajada opcional. `action`: controles a la derecha (p. ej. flechas del carrusel).
 */
export const SectionTitle = ({
  children,
  iconName,
  theme,
  lead,
  action,
}: {
  children: ReactNode;
  iconName?: string;
  theme: Theme;
  lead?: ReactNode;
  action?: ReactNode;
}) => {
  const Icon = iconName ? getIcon(iconName) : null;

  return (
    <header className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 md:mb-12">
      <div className="min-w-0">
        <h2
          className="flex items-center gap-3 text-[clamp(1.875rem,3.6vw,2.875rem)] leading-[1.08] font-semibold tracking-[-0.035em]"
          style={{ color: theme.page.text }}
        >
          {Icon ? (
            <Icon
              aria-hidden="true"
              className="size-[0.72em] shrink-0"
              style={{ color: theme.sectionTitle.to }}
            />
          ) : null}
          {children}
        </h2>
        {lead ? (
          <p
            className="mt-4 max-w-[60ch] text-base leading-relaxed text-pretty md:text-lg"
            style={{ color: theme.projects.body }}
          >
            {lead}
          </p>
        ) : null}
      </div>
      {action}
    </header>
  );
};
