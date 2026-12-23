import { lazy, Suspense, useCallback, useEffect, useState, type ComponentType } from "react";
import "./index.css";
import "./shared/presentation/styles/scrollbars.css";
import { ContentProvider, useSiteContent, type PageSectionId } from "./cms/application";
import { contentStore } from "./cms/infrastructure/contentStore";
import { paintTheme } from "./shared/presentation/hooks/themePaint";
import { LoadingScreen } from "./site/presentation/layout/LoadingScreen";
import { Navbar } from "./site/presentation/layout/Navbar";
import { MobileMenu } from "./site/presentation/layout/MobileMenu";
import { Footer } from "./site/presentation/layout/Footer";
import { RightWidget, ScrollProgress } from "./site/presentation/layout/FloatWidgets";
import { PageScrollbar } from "./site/presentation/layout/PageScrollbar";
import { Home } from "./site/presentation/sections/Home";
import { About } from "./site/presentation/sections/About";
import { Projects } from "./site/presentation/sections/Projects";
import { Certificates } from "./site/presentation/sections/Certificates";
import { DigitalServices } from "./site/presentation/sections/DigitalServices";
import { Contact } from "./site/presentation/sections/Contact";
import { visibleSections } from "./site/domain/sectionOrder";

/** Secciones que se ordenan y ocultan desde el panel (id = ancla `#id`); Home va siempre primero */
const SECTIONS: Record<PageSectionId, ComponentType> = {
  about: About,
  projects: Projects,
  certificates: Certificates,
  services: DigitalServices,
  contact: Contact,
};

// Panel local solo en dev: en build la rama se elimina y el admin no entra al bundle
const AdminLauncher = import.meta.env.DEV
  ? lazy(() =>
      import("./cms/presentation/AdminLauncher").then((m) => ({ default: m.AdminLauncher }))
    )
  : null;

function Site() {
  const { content, colorMode, theme } = useSiteContent();
  /** false mientras se ve la pantalla de carga (en cada carga de la página) */
  const [isLoaded, setIsLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const markLoaded = useCallback(() => setIsLoaded(true), []);

  useEffect(() => {
    document.title = content.meta.title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", content.meta.description);

    // Favicon de la pestaña (raíz primero: /favicon.ico es lo que piden las apps al compartir)
    const iconHref = content.meta.favicon || "/favicon.ico";
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]:not([type="image/svg+xml"])');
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
    root.style.setProperty("--accent", theme.sectionTitle.to);
    root.style.setProperty("--sb-color", theme.widget.progressTo);
    root.style.setProperty("--sb-color-solid", theme.widget.accent);
    root.style.colorScheme = colorMode === "light" ? "light" : "dark";
    // Mismo criterio que el estilo crítico de index.html (fondo antes del CSS)
    root.classList.toggle("light", colorMode === "light");
  }, [content.meta, theme.page, theme.widget, theme.sectionTitle, colorMode]);

  return (
    <>
      {!isLoaded && <LoadingScreen onComplete={markLoaded} />}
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
          <Home ready={isLoaded} />
          {visibleSections(content).map((id) => {
            const Section = SECTIONS[id];
            return <Section key={id} />;
          })}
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
    <ContentProvider store={contentStore} paintTheme={paintTheme}>
      <Site />
    </ContentProvider>
  );
}

export default App;
