import { useRef, type CSSProperties, type MouseEvent } from "react";
import { ChevronRight, X } from "lucide-react";
import { useSiteContent } from "../../../cms/application";
import { readAvailability } from "../../../shared/application/availability";
import { useModalFocus } from "../../../shared/presentation/hooks/focus";
import { getIcon } from "../../../shared/presentation/icons/IconRegistry";
import { CONTAINER } from "../../../shared/presentation/ui/layout";
import { navIcon, visibleNav } from "../../domain/sectionOrder";
import { goHome, onSectionLinkClick } from "../navigate";
import { useActiveSection } from "../useActiveSection";
import { BrandMark } from "../molecules/BrandMark";
import { ColorModeButton } from "../molecules/ColorModeButton";
import { CtaLink } from "../molecules/CtaLink";
import { SocialLinks } from "../molecules/SocialLinks";
import type { MenuState } from "./Navbar";

/** Retraso entre un elemento y el siguiente al abrir */
const STAGGER_MS = 40;

/**
 * Menú de móvil a pantalla completa. La cabecera repite la del sitio (la X cae donde estaba
 * el botón de abrir); las secciones ocupan el centro y el contacto queda abajo, junto al pulgar.
 */
export const MobileMenu = ({ menuOpen, setMenuOpen }: MenuState) => {
  const { content, theme } = useSiteContent();
  const menuRef = useRef<HTMLDivElement>(null);
  const close = () => setMenuOpen(false);
  useModalFocus(menuRef, menuOpen, close);

  const nav = visibleNav(content);
  const links = nav.filter((link) => !link.button);
  const buttons = nav.filter((link) => link.button);
  const active = useActiveSection(nav.map((l) => l.href).filter((href) => href.startsWith("#")));
  const availability = readAvailability(content.home.availability);
  const accent = theme.sectionTitle.to;
  const line = theme.projects.cardBorder;

  const onNavigate = (e: MouseEvent<HTMLAnchorElement>) => {
    close();
    onSectionLinkClick(e);
  };

  /** Entran uno tras otro; al cerrar se van a la vez */
  const enter = `transition-[transform,opacity] duration-300 ease-out ${
    menuOpen ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
  }`;
  const delay = (i: number): CSSProperties => ({ transitionDelay: menuOpen ? `${i * STAGGER_MS}ms` : "0ms" });

  return (
    <div
      ref={menuRef}
      id="mobile-menu"
      inert={!menuOpen}
      aria-hidden={!menuOpen}
      role="dialog"
      aria-modal="true"
      aria-label="Menú de navegación"
      className={`fixed inset-0 z-40 overflow-y-auto overscroll-contain transition-[opacity,visibility] duration-200 ease-out ${
        menuOpen ? "visible opacity-100" : "pointer-events-none invisible opacity-0"
      }`}
      style={{ backgroundColor: theme.nav.menuBg }}
    >
      <div className={`${CONTAINER} flex min-h-full flex-col`}>
        <div className="flex h-16 shrink-0 items-center justify-between">
          <BrandMark
            onClick={(e) => {
              close();
              goHome(e);
            }}
            className="-ml-2 px-2"
          />
          <div className="flex items-center gap-1">
            <ColorModeButton />
            <button
              type="button"
              onClick={close}
              aria-label="Cerrar menú"
              className="grid size-11 cursor-pointer place-items-center rounded-full transition-colors hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ color: theme.page.text }}
            >
              <X aria-hidden="true" className="size-6" />
            </button>
          </div>
        </div>

        <nav aria-label="Secciones" className="my-auto py-6">
          <ul className="border-b" style={{ borderColor: line }}>
            {links.map((link, i) => {
              const Icon = getIcon(navIcon(content, link));
              const isActive = active === link.href;
              return (
                <li
                  key={`${link.href}-${link.label}`}
                  className={`border-t ${enter}`}
                  style={{ borderColor: line, ...delay(i) }}
                >
                  <a
                    href={link.href}
                    onClick={onNavigate}
                    aria-current={isActive ? "true" : undefined}
                    className="flex min-h-[clamp(3.5rem,10dvh,5.5rem)] items-center gap-4 rounded text-2xl font-semibold tracking-tight transition-colors [color:var(--c)] active:[color:var(--ca)] focus-visible:outline-2 focus-visible:-outline-offset-2"
                    style={{ "--c": isActive ? accent : theme.page.text, "--ca": accent }}
                  >
                    {Icon ? (
                      <Icon
                        aria-hidden="true"
                        className="size-5 shrink-0"
                        style={{ color: isActive ? accent : theme.nav.base }}
                      />
                    ) : null}
                    <span className="min-w-0 flex-1">{link.label}</span>
                    <ChevronRight
                      aria-hidden="true"
                      className="size-5 shrink-0"
                      style={{ color: isActive ? accent : theme.nav.base }}
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={`grid gap-5 pb-8 ${enter}`} style={delay(links.length)}>
          {availability ? (
            <p className="flex items-center gap-2.5 text-[15px]" style={{ color: theme.projects.body }}>
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: availability.color }}
              />
              {availability.text}
            </p>
          ) : null}
          {buttons.map((link) => {
            const Icon = getIcon(link.icon);
            return (
              <CtaLink
                key={`${link.href}-${link.label}`}
                href={link.href}
                onClick={onNavigate}
                tokens={theme.home.ctaPrimary}
                className="w-full justify-center"
              >
                {Icon ? <Icon aria-hidden="true" className="size-5" /> : null}
                {link.label}
              </CtaLink>
            );
          })}
          <SocialLinks />
        </div>
      </div>
    </div>
  );
};
