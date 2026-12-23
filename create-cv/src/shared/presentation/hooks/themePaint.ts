import { flushSync } from "react-dom";
import {
  isRound,
  type PaintDirection,
  type RoundDirection,
  type ThemePaint,
} from "../../application/theme/themePaint";
import { prefersReducedMotion } from "./motion";
import { paintFrames } from "./paintEffects";

/** Nombre de la página nueva en la transición: la anterior se queda debajo, en «root» */
const NEXT = "theme-next";
/** Hacia dónde apunta el degradado de «Difuminado» */
const ANGLES: Record<Exclude<PaintDirection, RoundDirection>, number> = {
  up: 0,
  "up-right": 45,
  right: 90,
  "down-right": 135,
  down: 180,
  "down-left": 225,
  left: 270,
  "up-left": 315,
};

/** Pintado en curso: si se cambia otra vez antes de acabar, solo limpia el último */
let current: ViewTransition | null = null;

type PaintOptions = Pick<ThemePaint, "duration" | "effect" | "edge" | "params"> & { direction: PaintDirection };

/** Descubre la página nueva; devuelve las animaciones para cancelarlas al acabar */
function animatePaint(root: HTMLElement, { direction, duration, effect, edge, params }: PaintOptions): Animation[] {
  const timing = { duration, fill: "both" } as const;
  const image = `::view-transition-new(${NEXT})`;

  if (effect === "fade") {
    const { softness = 0, tilt = 0 } = params;
    if (!isRound(direction)) root.style.setProperty("--paint-angle", `${ANGLES[direction] + tilt}deg`);
    root.style.setProperty("--paint-soft", `${softness}%`);
    return [
      root.animate(
        { "--paint-at": ["0%", `${100 + softness}%`] },
        { ...timing, easing: "ease-in-out", pseudoElement: image }
      ),
    ];
  }

  const size = { width: window.innerWidth, height: window.innerHeight };
  const frames = paintFrames(effect, direction, params, size, edge);
  const animations = [root.animate({ clipPath: frames.paint }, { ...timing, pseudoElement: image })];
  if (edge) {
    // El grupo lleva el fondo de acento y asoma alrededor de la página nueva
    animations.push(
      root.animate({ clipPath: frames.rim }, { ...timing, pseudoElement: `::view-transition-group(${NEXT})` })
    );
  }
  return animations;
}

/**
 * Aplica `change` (un cambio de estado de React) y lo descubre como una capa de pintura que
 * cruza la pantalla: la página nueva aparece ya completa, sin tapar nada (View Transitions).
 * `effect` es la silueta con que avanza (ver paintEffects), con sus ajustes en `params`;
 * `edge`, la línea de acento en su borde.
 * Sin soporte del navegador o con «reducir movimiento», el cambio es inmediato.
 */
export function paintTheme(change: () => void, options: PaintOptions): void {
  if (typeof document.startViewTransition !== "function" || prefersReducedMotion()) {
    change();
    return;
  }

  const root = document.documentElement;
  const fade = options.effect === "fade";
  const reset = () => {
    root.classList.remove(
      "theme-painting",
      "theme-painting-edge",
      "theme-painting-fade",
      "theme-painting-out",
      "theme-painting-in"
    );
    for (const name of ["view-transition-name", "--paint-angle", "--paint-soft"]) root.style.removeProperty(name);
  };
  // Restos de un pintado a medias: la página actual debe capturarse como «root»
  reset();
  // Sin transiciones CSS: los colores de la página nueva ya deben ser los finales
  root.classList.add("theme-painting");
  root.classList.toggle("theme-painting-fade", fade);
  if (isRound(options.direction)) root.classList.add(`theme-painting-${options.direction}`);
  root.classList.toggle("theme-painting-edge", options.edge && !fade);

  const transition = document.startViewTransition(() => {
    flushSync(change);
    root.style.setProperty("view-transition-name", NEXT);
    // Con los colores finales ya calculados, las transiciones vuelven: un carrusel que avance
    // durante el pintado se funde como siempre, y al acabar no hay que recalcular toda la página
    void root.offsetHeight;
    root.classList.remove("theme-painting");
  });
  current = transition;

  let animations: Animation[] = [];
  transition.ready
    .then(() => {
      animations = animatePaint(root, options);
    })
    // Pestaña oculta u otro cambio encima: el tema ya está aplicado, solo falta la animación
    .catch(() => {});

  void transition.finished.finally(() => {
    // Con fill, seguirían aplicándose al siguiente pintado
    animations.forEach((a) => a.cancel());
    if (current !== transition) return;
    current = null;
    reset();
  });
}
