import { X } from "lucide-react";
import { NavLinks } from "./molecules/NavLinks";
import { useContent } from "../content/ContentContext";
import { resolveTheme } from "../content/theme";

export const MobileMenu = ({ menuOpen, setMenuOpen }) => {
  const { content } = useContent();
  const theme = resolveTheme(content);
  const close = () => setMenuOpen(false);

  return (
    <div
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menú de navegación"
      className={`fixed top-0 left-0 w-full z-40 flex flex-col items-center justify-center
                     transition-[height,opacity] duration-300 ease-in-out ${
                       menuOpen
                         ? "h-screen opacity-100 pointer-events-auto"
                         : "h-0 opacity-0 pointer-events-none"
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
