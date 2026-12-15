import type { Dispatch, MouseEvent, SetStateAction } from "react";
import { Menu, Moon, Sun } from "lucide-react";
import { NavLinks } from "../molecules/NavLinks";
import { BrandMark } from "../molecules/BrandMark";
import { useContent } from "../../../cms/application";
import { goHome } from "../navigate";
import { useBodyScrollLock } from "../../../shared/presentation/hooks/scroll";
import { CONTAINER } from "../../../shared/presentation/ui/layout";

/** Estado del menú móvil (compartido por Navbar y MobileMenu) */
export interface MenuState {
  menuOpen: boolean;
  setMenuOpen: Dispatch<SetStateAction<boolean>>;
}

export const Navbar = ({ menuOpen, setMenuOpen }: MenuState) => {
  const { colorMode, toggleColorMode, theme } = useContent();

  useBodyScrollLock(menuOpen);

  const onBrandClick = (e: MouseEvent) => {
    setMenuOpen(false);
    goHome(e);
  };

  const isLight = colorMode === "light";

  return (
    <nav
      className="fixed top-0 w-full font-bold z-40 backdrop-blur-lg border-b shadow-lg"
      style={{
        backgroundColor: theme.nav.barBg,
        borderColor: theme.nav.barBorder,
      }}
    >
      <div className={CONTAINER}>
        <div className="flex justify-between items-center h-16">
          <BrandMark onClick={onBrandClick} className="px-2" />

          <div className="flex items-center gap-1">
            <div className="hidden md:flex items-center space-x-8 mr-2">
              <NavLinks
                wipe
                className="min-h-11 inline-flex items-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
                itemClassName="py-2"
              />
            </div>

            <button
              type="button"
              onClick={toggleColorMode}
              aria-label={
                isLight
                  ? "Cambiar a modo oscuro"
                  : "Cambiar a modo claro"
              }
              title={isLight ? "Modo oscuro" : "Modo claro"}
              className="w-11 h-11 grid place-items-center rounded transition-colors hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ color: theme.page.text }}
            >
              {isLight ? (
                <Moon aria-hidden="true" className="size-5" />
              ) : (
                <Sun aria-hidden="true" className="size-5" />
              )}
            </button>

            <button
              type="button"
              aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className={`w-11 h-11 grid place-items-center relative z-40 md:hidden transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 rounded ${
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
