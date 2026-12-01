export const SkillBadge = ({ children, tone = "blue", theme }) => {
  const palette = theme?.badge?.[tone] ?? theme?.badge?.blue ?? {};
  const bg = palette.bg || "rgba(59, 130, 246, 0.1)";
  const text = palette.text || "#3b82f6";
  const hoverBg = palette.hoverBg || bg;

  return (
    <span
      className="py-1 px-3 rounded-full text-sm transition-[background-color,box-shadow] duration-150 cursor-default"
      style={{ backgroundColor: bg, color: text }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = hoverBg;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = bg;
      }}
    >
      {children}
    </span>
  );
};
