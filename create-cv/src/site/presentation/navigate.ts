import type { MouseEvent } from "react";
import { prefersReducedMotion } from "../../shared/presentation/hooks/motion";
import { maxPageScroll } from "../../shared/presentation/hooks/scroll";

/** Evento: el visitante elige un plan/paquete en Servicios y el formulario lo recoge */
export const CONTACT_PLAN_EVENT = "portafolio:select-contact-plan";

export type ContactPlanDetail = { subject?: string; plan?: string };

let activeScrollRaf = 0;

/** Si el visitante mueve la página mientras baja sola, manda él */
const USER_SCROLL = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

function stopScroll(): void {
  cancelAnimationFrame(activeScrollRaf);
  activeScrollRaf = 0;
  USER_SCROLL.forEach((type) => window.removeEventListener(type, stopScroll));
}

/**
 * Scroll lento hasta `id` (suavizado, ~1.4 s). Con «reducir movimiento» salta al destino.
 * Cancela el scroll anterior si se lanza otro mientras tanto.
 */
export function scrollToIdSlow(id: string, durationMs = 1400): void {
  const el = document.getElementById(id);
  if (!el) return;

  stopScroll();

  const commitHash = () => {
    if (window.location.hash !== `#${id}`) {
      history.replaceState(null, "", `#${id}`);
    }
  };

  if (prefersReducedMotion()) {
    el.scrollIntoView({ behavior: "auto", block: "start" });
    commitHash();
    return;
  }

  const startY = window.scrollY;
  const targetY = Math.min(
    el.getBoundingClientRect().top + startY,
    maxPageScroll()
  );
  const delta = targetY - startY;
  if (Math.abs(delta) < 2) {
    commitHash();
    return;
  }

  const start = performance.now();
  // easeInOutCubic: arranca suave, acelera al medio, frena al llegar
  const ease = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const step = (now: number) => {
    const t = Math.min(1, (now - start) / durationMs);
    window.scrollTo(0, startY + delta * ease(t));
    if (t < 1) {
      activeScrollRaf = requestAnimationFrame(step);
    } else {
      stopScroll();
      commitHash();
    }
  };
  USER_SCROLL.forEach((type) => window.addEventListener(type, stopScroll, { passive: true }));
  activeScrollRaf = requestAnimationFrame(step);
}

/**
 * Clic en un enlace `#seccion`: baja despacio en vez de saltar. Los demás enlaces y los
 * clics con modificador (abrir en otra pestaña) siguen su curso normal.
 */
export function onSectionLinkClick(e: MouseEvent<HTMLAnchorElement>): void {
  const href = e.currentTarget.getAttribute("href") ?? "";
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const id = href.startsWith("#") ? href.slice(1) : "";
  if (!id || !document.getElementById(id)) return;
  e.preventDefault();
  scrollToIdSlow(id);
}

/** Elige servicio + plan en el formulario de contacto y baja lento hasta él */
export function selectContactPlan(subject: string, plan: string): void {
  const detail: ContactPlanDetail = { subject, plan };
  window.dispatchEvent(
    new CustomEvent<ContactPlanDetail>(CONTACT_PLAN_EVENT, { detail })
  );
  scrollToIdSlow("contact");
}

/**
 * Navega al home (sección #home) desde cualquier punto.
 * Si la ruta activa es otro hash (#/admin u otra), se limpia y se va a home.
 */
export function goHome(event?: { preventDefault: () => void }): void {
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

  scrollToIdSlow("home");
}
