import { useId, type ReactNode } from "react";
import { getIcon, type IconComponent } from "../icons/IconRegistry";
import type { Theme } from "../../application/theme/defaultTheme";

/**
 * Título de sección con degradado del tema (sectionTitle.from → to).
 * El icono usa exactamente el mismo degradado (SVG linearGradient) para que coincida con el texto.
 */
export const SectionTitle = ({
  children,
  icon: Icon,
  iconName,
  theme,
}: {
  children: ReactNode;
  icon?: IconComponent;
  iconName?: string;
  theme?: Theme;
}) => {
  const Resolved = Icon ?? (iconName ? getIcon(iconName) : null);
  const from = theme?.sectionTitle?.from || "#2563eb";
  const to = theme?.sectionTitle?.to || "#22d3ee";
  const gradientId = `section-title-${useId().replace(/[^\w-]/g, "")}`;

  return (
    <h2
      className="text-3xl font-bold mb-8 tracking-tight bg-clip-text text-transparent text-center text-balance"
      style={{ backgroundImage: `linear-gradient(to right, ${from}, ${to})` }}
    >
      {Resolved ? (
        <span className="inline-flex items-center gap-2 justify-center">
          <svg aria-hidden="true" width="0" height="0" className="absolute">
            <defs>
              <linearGradient
                id={gradientId}
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="0"
                x2="24"
                y2="0"
              >
                <stop offset="0%" stopColor={from} />
                <stop offset="100%" stopColor={to} />
              </linearGradient>
            </defs>
          </svg>
          <Resolved
            aria-hidden="true"
            className="size-7 shrink-0"
            color={`url(#${gradientId})`}
          />
          <span>{children}</span>
        </span>
      ) : (
        children
      )}
    </h2>
  );
};
