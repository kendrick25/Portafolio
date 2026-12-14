import { scrollBehavior } from "../../shared/presentation/hooks/scroll";
/**
 * Navega al home (sección #home) desde cualquier punto.
 * Si la ruta activa es otro hash (#/admin u otra), se limpia y se va a home.
 */
export function goHome(event) {
  if (event) event.preventDefault();

  const hash = window.location.hash;
  // Rutas “de página” (#/admin, #/algo) o anclas distintas: limpiar y ir a home
  if (hash && hash !== "#home") {
    if (hash === "#/admin" || hash.startsWith("#/")) {
      history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
    }
  }

  const el = document.getElementById("home");
  if (el) {
    el.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  } else {
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  }

  if (window.location.hash !== "#home") {
    history.replaceState(null, "", "#home");
  }
}
