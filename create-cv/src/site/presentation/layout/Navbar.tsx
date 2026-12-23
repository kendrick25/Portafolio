import { useState, type Dispatch, type MouseEvent, type SetStateAction } from "react";
import { Menu } from "lucide-react";
import { NavLinks } from "../molecules/NavLinks";
import { ColorModeButton } from "../molecules/ColorModeButton";
import { BrandMark } from "../molecules/BrandMark";
import { useSiteContent } from "../../../cms/application";
import { goHome } from "../navigate";
import { useBodyScrollLock, usePageScrollFrame } from "../../../shared/presentation/hooks/scroll";
import { CONTAINER } from "../../../shared/presentation/ui/layout";

/** Estado del menú móvil (compartido por Navbar y MobileMenu) */
export interface MenuState {
  menuOpen: boolean;
  setMenuOpen: Dispatch<SetStateAction<boolean>>;
}

export const Navbar = ({ menuOpen, setMenuOpen }: MenuState) => {
  const { theme } = useSiteContent();

  const [scrolled, setScrolled] = useState(false);

  useBodyScrollLock(menuOpen);
  usePageScrollFrame(() => setScrolled(window.scrollY > 8));

  const onBrandClick = (e: MouseEvent) => {
    setMenuOpen(false);
    goHome(e);
  };

  return (
    <nav
      className={`fixed top-0 w-full z-40 border-b transition-[background-color,border-color] duration-200 ${
        scrolled ? "backdrop-blur-md backdrop-saturate-150" : ""
      }`}
      style={{
        // Arriba del todo la barra se funde con el hero
        backgroundColor: scrolled ? theme.nav.barBg : "transparent",
        borderColor: scrolled ? theme.nav.barBorder : "transparent",
      }}
    >
      <div className={CONTAINER}>
        <div className="flex justify-between items-center h-16">
          <BrandMark onClick={onBrandClick} className="-ml-2 px-2" />

          <div className="flex items-center gap-1">
            <div className="hidden lg:flex items-center gap-7 mr-2">
              <NavLinks
                className="min-h-11 py-2 text-sm font-medium inline-flex items-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
              />
            </div>

            <ColorModeButton />

            <button
              type="button"
              aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className={`w-11 h-11 grid place-items-center relative z-40 lg:hidden transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 rounded ${
                menuOpen
                  ? "opacity-0 pointer-events-none"
                  : "opacity-100"
              }`}
              style={{ color: theme.page.text }}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <Menu aria-hidden="true" className="size-6" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};
