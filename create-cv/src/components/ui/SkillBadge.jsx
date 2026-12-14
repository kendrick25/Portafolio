import { getIcon } from "../../content/IconRegistry";
import { normalizeTech } from "../../content/techs.jsx";

export const SkillBadge = ({
  children,
  tech,
  tone = "blue",
  theme,
  icon,
}) => {
  const palette = theme?.badge?.[tone] ?? theme?.badge?.blue ?? {};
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
