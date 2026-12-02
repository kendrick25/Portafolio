import { useState } from "react";
import { getIcon } from "../../content/IconRegistry";
import { useContent } from "../../content/ContentContext";
import { resolveTheme } from "../../content/theme";
import { LegalModal } from "../ui/LegalModal";
import { goHome } from "../../utils/navigate";

export const Footer = () => {
  const { content } = useContent();
  const footer = content.footer;
  const brand = content.brand;
  const legal = content.legal || {};
  const theme = resolveTheme(content);
  const t = theme.footer;
  const b = theme.brand;

  const [legalOpen, setLegalOpen] = useState(null); // 'terms' | 'privacy' | null

  const termsLabel = legal.termsLabel || "Términos y Condiciones";
  const privacyLabel = legal.privacyLabel || "Política de Privacidad";
  const closeLabel = legal.closeLabel || "Cerrar";

  const openLegal = (key) => {
    const doc = legal[key];
    if (doc?.sections?.length) setLegalOpen(key);
  };

  const activeDoc = legalOpen ? legal[legalOpen] : null;

  return (
    <>
      <footer
        className="border-t backdrop-blur-lg mt-auto"
        style={{ backgroundColor: t.bg, borderColor: t.border }}
      >
        <div className="max-w-5xl mx-auto px-4 py-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-center md:text-left shrink-0">
            {/* Misma marca que el header �?' home */}
            <a
              href="#home"
              onClick={goHome}
              aria-label="Ir al inicio"
              className="font-mono text-xl font-bold rounded focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ color: theme.page.text }}
            >
              {brand.prefix}
              <span style={{ color: b.middle }}>{brand.middle}</span>
              <span style={{ color: b.suffix }}>{brand.suffix}</span>
              <span style={{ color: b.tag }}>{brand.tag}</span>
            </a>
          </div>

          <ul className="flex items-center gap-2 shrink-0">
            {footer.socials.map(({ href, label, icon }) => {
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
        </div>

        {/* Barra legal (patrón MILORD): Términos · Privacidad */}
        <div
          className="max-w-5xl mx-auto px-4 pb-6 border-t pt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 md:justify-between"
          style={{ borderColor: t.border }}
        >
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 list-none m-0 p-0">
            <li>
              <button
                type="button"
                onClick={() => openLegal("terms")}
                disabled={!legal.terms?.sections?.length}
                className="text-sm min-h-11 inline-flex items-center rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ color: t.link }}
                onMouseEnter={(e) => {
                  if (!e.currentTarget.disabled)
                    e.currentTarget.style.color = t.linkHover;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = t.link;
                }}
              >
                {termsLabel}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => openLegal("privacy")}
                disabled={!legal.privacy?.sections?.length}
                className="text-sm min-h-11 inline-flex items-center rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ color: t.link }}
                onMouseEnter={(e) => {
                  if (!e.currentTarget.disabled)
                    e.currentTarget.style.color = t.linkHover;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = t.link;
                }}
              >
                {privacyLabel}
              </button>
            </li>
          </ul>
          <p
            className="text-xs m-0 text-center md:text-right"
            style={{ color: t.muted }}
          >
            © {new Date().getFullYear()} {footer.copyrightName} · Todos los
            derechos reservados
          </p>
        </div>
      </footer>

      <LegalModal
        doc={activeDoc}
        onClose={() => setLegalOpen(null)}
        closeLabel={closeLabel}
      />
    </>
  );
};
