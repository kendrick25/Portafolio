import type { Theme } from "../../../../shared/application/theme/defaultTheme";

/** Lista de la sección: punto de color y, si lo hay, título sobre el texto */
export function PointList({
  items = [],
  theme,
  className = "",
}: {
  items?: { title?: string; text: string }[];
  theme: Theme;
  className?: string;
}) {
  return (
    <ul className={`space-y-3 text-sm leading-relaxed ${className}`} style={{ color: theme.projects.body }}>
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span
            className="mt-[0.45rem] size-2 shrink-0 rounded-full"
            style={{ backgroundColor: theme.sectionTitle.to }}
            aria-hidden="true"
          />
          <div className="min-w-0">
            {item.title ? (
              <p className="font-semibold" style={{ color: theme.projects.title }}>
                {item.title}
              </p>
            ) : null}
            <p className="text-pretty">{item.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
