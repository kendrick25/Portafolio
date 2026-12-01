import { getIcon } from "../../content/IconRegistry";

export const SectionTitle = ({
  children,
  icon: Icon,
  iconName,
  theme,
}) => {
  const Resolved = Icon ?? (iconName ? getIcon(iconName) : null);
  const from = theme?.sectionTitle?.from || "#2563eb";
  const to = theme?.sectionTitle?.to || "#22d3ee";
  const iconColor = theme?.sectionTitle?.icon || "#67e8f9";

  return (
    <h2
      className="text-3xl font-bold mb-8 tracking-tight bg-clip-text text-transparent text-center text-balance"
      style={{
        backgroundImage: `linear-gradient(to right, ${from}, ${to})`,
      }}
    >
      {Resolved ? (
        <span className="inline-flex items-center gap-2 justify-center">
          <Resolved
            aria-hidden="true"
            className="size-7 shrink-0"
            style={{ color: iconColor }}
          />
          <span>{children}</span>
        </span>
      ) : (
        children
      )}
    </h2>
  );
};
