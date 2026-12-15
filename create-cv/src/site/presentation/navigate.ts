import { prefersReducedMotion } from "../../shared/presentation/hooks/motion";
import { maxPageScroll, scrollBehavior } from "../../shared/presentation/hooks/scroll";

/** Evento: el visitante elige un plan/paquete en Servicios y el formulario lo recoge */
export const CONTACT_PLAN_EVENT = "portafolio:select-contact-plan";

export type ContactPlanDetail = { subject?: string; plan?: string };

let activeScrollRaf = 0;

/**
 * Scroll lento hasta `id` (suavizado, ~1.4 s). Con «reducir movimiento» salta al destino.
 * Cancela el scroll anterior si se lanza otro mientras tanto.
 */
export function scrollToIdSlow(id: string, durationMs = 1400): void {
  const el = document.getElementById(id);
  if (!el) return;

  cancelAnimationFrame(activeScrollRaf);
  activeScrollRaf = 0;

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
      activeScrollRaf = 0;
      commitHash();
    }
  };
  activeScrollRaf = requestAnimationFrame(step);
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
