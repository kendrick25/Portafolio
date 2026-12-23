import { getIcon } from "../../../shared/presentation/icons/IconRegistry";
import { useSiteContent } from "../../../cms/application";

/** Redes y contacto directo (panel → Footer): pie de página y menú móvil */
export const SocialLinks = ({ className = "" }: { className?: string }) => {
  const { content, theme } = useSiteContent();
  const t = theme.footer;
  if (!content.footer.socials.length) return null;
  return (
    <ul className={`flex items-center gap-2 ${className}`}>
      {content.footer.socials.map(({ href, label, icon }) => {
        const Icon = getIcon(icon);
        if (!Icon) return null;
        return (
          <li key={label}>
            <a
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={
                href.startsWith("http")
                  ? "noopener noreferrer"
                  : undefined
              }
              aria-label={label}
              className="w-11 h-11 grid place-items-center rounded-full border transition-[color,border-color,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                borderColor: t.socialBorder,
                color: t.socialText,
                backgroundColor: "transparent",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = t.socialHover;
                e.currentTarget.style.borderColor = t.socialHoverBorder;
                e.currentTarget.style.backgroundColor = t.socialHoverBg;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = t.socialText;
                e.currentTarget.style.borderColor = t.socialBorder;
                e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              <Icon aria-hidden="true" className="size-5" />
            </a>
          </li>
        );
      })}
    </ul>
  );
};
