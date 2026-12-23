import { useRef } from "react";
import { X } from "lucide-react";
import { NavLinks } from "../molecules/NavLinks";
import { useContent } from "../../../cms/application";
import { useModalFocus } from "../../../shared/presentation/hooks/focus";
import type { MenuState } from "./Navbar";

export const MobileMenu = ({ menuOpen, setMenuOpen }: MenuState) => {
  const { theme } = useContent();
  const menuRef = useRef<HTMLDivElement>(null);
  const close = () => setMenuOpen(false);
  useModalFocus(menuRef, menuOpen, close);

  return (
    <div
      ref={menuRef}
      id="mobile-menu"
      inert={!menuOpen}
      aria-hidden={!menuOpen}
      role="dialog"
      aria-modal="true"
      aria-label="Menú de navegación"
      className={`fixed inset-0 z-40 flex flex-col items-center justify-center transition-[opacity,visibility] duration-300 ease-in-out ${
        menuOpen
          ? "visible opacity-100 pointer-events-auto"
          : "invisible opacity-0 pointer-events-none"
      }`}
      style={{ backgroundColor: theme.nav.menuBg }}
    >
      <button
        type="button"
        onClick={close}
        aria-label="Cerrar menú"
        className="absolute top-4 right-4 w-11 h-11 grid place-items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 rounded cursor-pointer"
        style={{ color: theme.page.text }}
      >
        <X aria-hidden="true" className="size-7" />
      </button>

      <NavLinks
        onNavigate={close}
        buttonSize="lg"
        className="text-2xl font-semibold my-4 min-h-11 inline-flex items-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 rounded"
        getStaggerClass={() =>
          `transform transition-[transform,opacity] duration-300 ${
            menuOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
          }`
        }
      />
    </div>
  );
};
