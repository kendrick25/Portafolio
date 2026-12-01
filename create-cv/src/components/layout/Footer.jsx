import { getIcon } from "../../content/IconRegistry";
import { useContent } from "../../content/ContentContext";
import { resolveTheme } from "../../content/theme";

export const Footer = () => {
  const { content } = useContent();
  const footer = content.footer;
  const brand = content.brand;
  const theme = resolveTheme(content.theme);
  const t = theme.footer;
  const b = theme.brand;

  return (
    <footer
      className="border-t backdrop-blur-lg mt-auto"
      style={{ backgroundColor: t.bg, borderColor: t.border }}
    >
      <div className="max-w-5xl mx-auto px-4 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left">
          {/* Misma marca que el header */}
          <a
            href="#home"
            className="font-mono text-xl font-bold rounded focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ color: theme.page.text }}
          >
            {brand.prefix}
            <span style={{ color: b.middle }}>{brand.middle}</span>
            <span style={{ color: b.suffix }}>{brand.suffix}</span>
            <span style={{ color: b.tag }}>{brand.tag}</span>
          </a>
          <p className="mt-2 text-sm" style={{ color: t.muted }}>
            © {new Date().getFullYear()} {footer.copyrightName}
          </p>
        </div>

        <nav
          aria-label={footer.linksLabel}
          className="flex flex-wrap justify-center gap-x-5 gap-y-2"
        >
          {content.nav.map(({ href, label, color, hoverColor }) => (
            <a
              key={`${href}-${label}`}
              href={href}
              className="text-sm transition-colors min-h-11 inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
              style={{ color: color || t.link }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = hoverColor || t.linkHover;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = color || t.link;
              }}
            >
              {label}
            </a>
          ))}
        </nav>

        <ul className="flex items-center gap-2">
          {footer.socials.map(({ href, label, icon }) => {
            const Icon = getIcon(icon);
            if (!Icon) return null;
            return (
              <li key={label}>
                <a
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={
                    href.startsWith("http") ? "noopener noreferrer" : undefined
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
      </div>
    </footer>
  );
};
