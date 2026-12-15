import { useState } from "react";
import { getIcon } from "../../../shared/presentation/icons/IconRegistry";
import { useContent } from "../../../cms/application";
import { LegalModal } from "../../../shared/presentation/ui/LegalModal";
import { BrandMark } from "../molecules/BrandMark";
import { CONTAINER } from "../../../shared/presentation/ui/layout";
import type { LegalContent } from "../../../cms/domain/types";

type LegalKey = "terms" | "privacy";
import { AccentWipe } from "../../../shared/presentation/ui/AccentWipe";
import { accentGradient, solidPaint } from "../../../shared/presentation/ui/accentPaint";

export const Footer = () => {
  const { content, theme } = useContent();
  const footer = content.footer;
  const legal: Partial<LegalContent> = content.legal || {};
  const t = theme.footer;

  const [legalOpen, setLegalOpen] = useState<LegalKey | null>(null);

  const termsLabel = legal.termsLabel || "Términos y Condiciones";
  const privacyLabel = legal.privacyLabel || "Política de Privacidad";
  const closeLabel = legal.closeLabel || "Cerrar";

  const openLegal = (key: LegalKey) => {
    const doc = legal[key];
    if (doc?.sections?.length) setLegalOpen(key);
  };

  const activeDoc = (legalOpen && legal[legalOpen]) || null;

  return (
    <>
      <footer
        className="border-t backdrop-blur-lg mt-auto"
        style={{ backgroundColor: t.bg, borderColor: t.border }}
      >
        <div className={`${CONTAINER} py-10 flex flex-col md:flex-row items-center justify-between gap-8`}>
          <div className="text-center md:text-left shrink-0">
            {/* Misma marca que el header → home */}
            <BrandMark />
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
          className={`${CONTAINER} pb-6 border-t pt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 md:justify-between`}
          style={{ borderColor: t.border }}
        >
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 list-none m-0 p-0">
            {(
              [
                ["terms", termsLabel],
                ["privacy", privacyLabel],
              ] as const
            ).map(([key, label]) => {
              const empty = !legal[key]?.sections?.length;
              return (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => openLegal(key)}
                    disabled={empty}
                    // Sin `group` si está vacío: el barrido no debe insinuar que se puede abrir
                    className={`${empty ? "" : "group"} text-sm min-h-11 inline-flex items-center rounded disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2`}
                    style={{ color: t.link }}
                  >
                    <AccentWipe
                      label={label}
                      bar={accentGradient(theme)}
                      paint={solidPaint(t.linkHover)}
                    />
                  </button>
                </li>
              );
            })}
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
