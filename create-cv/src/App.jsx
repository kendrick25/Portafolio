import { useEffect, useState } from "react";
import "./index.css";
import "./styles/scrollbars.css";
import { ContentProvider, useContent } from "./content/ContentContext";
import { resolveTheme } from "./content/theme";
import { AdminLauncher } from "./admin/AdminLauncher";
import { LoadingScreen } from "./components/LoadingScreen";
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

function Site() {
  const { content } = useContent();
  const theme = resolveTheme(content.theme);
  const [isLoaded, setIsLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.title = content.meta.title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", content.meta.description);
    document.body.style.backgroundColor = theme.page.background;
    document.body.style.color = theme.page.text;

    // Variables de la barra de scroll personalizada (estilo MILORD)
    const root = document.documentElement;
    root.style.setProperty("--sb-color", theme.widget.progressTo);
    root.style.setProperty("--sb-color-solid", theme.widget.accent);
  }, [content.meta, theme.page, theme.widget]);

  return (
    <>
      {!isLoaded && <LoadingScreen onComplete={() => setIsLoaded(true)} />}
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
        <AdminLauncher />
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
