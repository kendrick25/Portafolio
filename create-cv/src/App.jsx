import { lazy, Suspense, useEffect, useRef, useState } from "react";
import "./index.css";
import "./styles/scrollbars.css";
import { ContentProvider, useContent } from "./content/ContentContext";
import { resolveTheme } from "./content/theme";
import { LoadingScreen } from "./components/LoadingScreen";
import { ThemeTransition } from "./components/ThemeTransition";
import { Navbar } from "./components/Navbar";
import { MobileMenu } from "./components/MobileMenu";
import { Footer } from "./components/layout/Footer";
import { RightWidget, ScrollProgress } from "./components/layout/FloatWidgets";
import { PageScrollbar } from "./components/layout/PageScrollbar";
import { Home } from "./components/sections/Home";
import { About } from "./components/sections/About";
import { Projects } from "./components/sections/Projects";
import { Certificates } from "./components/sections/Certificates";
import { DigitalServices } from "./components/sections/DigitalServices";
import { Contact } from "./components/sections/Contact";

// Panel local solo en dev: en build la rama se elimina y el admin no entra al bundle
const AdminLauncher = import.meta.env.DEV
  ? lazy(() =>
      import("./admin/AdminLauncher").then((m) => ({ default: m.AdminLauncher }))
    )
  : null;

function Site() {
  const { content, colorMode } = useContent();
  const theme = resolveTheme(content);
  const [isLoaded, setIsLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [themeWipe, setThemeWipe] = useState(false);
  const skipFirstMode = useRef(true);

  // Animación de carga/descarga al cambiar claro ↔ oscuro
  useEffect(() => {
    if (skipFirstMode.current) {
      skipFirstMode.current = false;
      return;
    }
    setThemeWipe(true);
    const t = setTimeout(() => setThemeWipe(false), 780);
    return () => clearTimeout(t);
  }, [colorMode]);

  useEffect(() => {
    document.title = content.meta.title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", content.meta.description);

    // Favicon de la pestaña
    const iconHref = content.meta.favicon || "/vite.svg";
    let link = document.querySelector('link[rel="icon"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.setAttribute("href", iconHref);
    if (iconHref.includes(".svg") || iconHref.startsWith("data:image/svg")) {
      link.setAttribute("type", "image/svg+xml");
    } else {
      link.removeAttribute("type");
    }

    document.body.style.backgroundColor = theme.page.background;
    document.body.style.color = theme.page.text;

    const root = document.documentElement;
    root.style.setProperty("--sb-color", theme.widget.progressTo);
    root.style.setProperty("--sb-color-solid", theme.widget.accent);
    root.style.colorScheme = colorMode === "light" ? "light" : "dark";
  }, [content.meta, theme.page, theme.widget, colorMode]);

  return (
    <>
      {!isLoaded && <LoadingScreen onComplete={() => setIsLoaded(true)} />}
      {themeWipe && <ThemeTransition mode={colorMode} />}
      <div
        className={`min-h-screen transition-opacity duration-700 flex flex-col ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
        style={{
          backgroundColor: theme.page.background,
          color: theme.page.text,
        }}
      >
        <Navbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
        <MobileMenu menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
        <ScrollProgress />
        <main className="flex-1">
          <Home />
          <About />
          <Projects />
          <Certificates />
          <DigitalServices />
          <Contact />
        </main>
        <Footer />
        <PageScrollbar />
        <RightWidget />
        {AdminLauncher && (
          <Suspense fallback={null}>
            <AdminLauncher />
          </Suspense>
        )}
      </div>
    </>
  );
}

function App() {
  return (
    <ContentProvider>
      <Site />
    </ContentProvider>
  );
}

export default App;
