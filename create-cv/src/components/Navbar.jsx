import { useEffect } from "react";
import { Menu } from "lucide-react";
import { NavLinks } from "./molecules/NavLinks";
import { useContent } from "../content/ContentContext";
import { resolveTheme } from "../content/theme";

export const Navbar = ({ menuOpen, setMenuOpen }) => {
  const { content } = useContent();
  const brand = content.brand;
  const theme = resolveTheme(content.theme);
  const b = theme.brand;

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <nav
      className="fixed top-0 w-full font-bold z-40 backdrop-blur-lg border-b shadow-lg"
      style={{
        backgroundColor: theme.nav.barBg,
        borderColor: theme.nav.barBorder,
      }}
    >
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <a
            href="#home"
            className="px-2 font-mono text-xl font-bold rounded focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ color: theme.page.text }}
          >
            {brand.prefix}
            <span style={{ color: b.middle }}>{brand.middle}</span>
            <span style={{ color: b.suffix }}>{brand.suffix}</span>
            <span style={{ color: b.tag }}>{brand.tag}</span>
          </a>

          <button
            type="button"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className={`w-11 h-11 grid place-items-center relative z-40 md:hidden transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 rounded ${
              menuOpen ? "opacity-0 pointer-events-none" : "opacity-100"
            }`}
            style={{ color: theme.page.text }}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <Menu aria-hidden="true" className="size-6" />
          </button>

          <div className="hidden md:flex items-center space-x-8">
            <NavLinks
              className="min-h-11 inline-flex items-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
              itemClassName="py-2"
            />
          </div>
        </div>
      </div>
    </nav>
  );
};
