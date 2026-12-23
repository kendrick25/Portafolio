import type { ReactNode } from "react";
import { getIcon } from "../icons/IconRegistry";
import { normalizeTech, type TechInput } from "../icons/techs";
import type { Theme } from "../../application/theme/defaultTheme";

export type BadgeTone = keyof Theme["badge"];

export const SkillBadge = ({
  children,
  tech,
  tone = "blue",
  theme,
  icon,
}: {
  children: ReactNode;
  tech?: TechInput;
  tone?: BadgeTone;
  theme?: Theme;
  /** Icono explícito; si no, el del tech */
  icon?: string;
}) => {
  const palette: Partial<Theme["badge"]["blue"]> = theme?.badge?.[tone] ?? theme?.badge?.blue ?? {};
  const bg = palette.bg || "rgba(59, 130, 246, 0.1)";
  const text = palette.text || "#3b82f6";
  const hoverBg = palette.hoverBg || bg;

  /* icono: prop explícito o desde el objeto tech */
  const iconName =
    icon || (tech != null ? normalizeTech(tech).icon : "") || "";
  const Icon = iconName ? getIcon(iconName) : null;

  return (
    <span
      className="inline-flex items-center gap-1.5 py-1 px-3 rounded-full text-sm transition-[background-color,box-shadow] duration-150 cursor-default"
      style={{ backgroundColor: bg, color: text }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = hoverBg;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = bg;
      }}
    >
      {Icon ? <Icon aria-hidden="true" className="size-3.5 shrink-0" /> : null}
      {children}
    </span>
  );
};

/** Lista de badges a partir de techs (string | { name, icon }) */
export const SkillBadgeList = ({
  techs = [],
  tone = "blue",
  theme,
  className = "flex flex-wrap gap-2",
}: {
  techs?: TechInput[];
  tone?: BadgeTone;
  theme?: Theme;
  className?: string;
}) => (
  <div className={className}>
    {techs.map((tech, i) => {
      const { name } = normalizeTech(tech);
      return (
        <SkillBadge key={`${name}-${i}`} tone={tone} theme={theme} tech={tech}>
          {name}
        </SkillBadge>
      );
    })}
  </div>
);
